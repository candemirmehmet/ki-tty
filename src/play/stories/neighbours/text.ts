// Story "neighbours": carrying and borrowing in written sums, told as a street of houses. Every
// line here is NEW: a draft without a native-speaker review (ADR-0015).
import { joined, variants } from "../../kit/index.ts";
import type { Bi } from "../../kit/index.ts";
import { sein } from "../../kit/numbers.ts";
// X01: added below the existing imports, so no existing line changes (Phase 1 text freeze).
import { moneyWords } from "../../kit/money-math.ts";
import { count } from "../../kit/numbers.ts";
import type { Op } from "./logic.ts";

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const pick = <T>(xs: readonly T[], i: number): T => xs[Math.max(0, Math.min(xs.length - 1, i))] as T;

/** The recorded pieces of a line: a joined line gives its parts back, so joining again keeps each one. */
const pieces = (l: Bi): Bi[] => (l.parts ? l.parts.de.map((de, i) => ({ de, tr: l.parts?.tr[i] ?? "" })) : [l]);
/**
 * Lines spoken one after the other, as one bubble; each line keeps its own recording. A single line
 * comes back as it is (no parts), so replay and a language switch find its whole-line recording.
 */
export const join = (...lines: readonly Bi[]): Bi => {
  const ps = lines.flatMap(pieces);
  return ps.length === 1 ? (ps[0] as Bi) : joined(...ps);
};

const UNIT = [
  { de: "Einer", tr: "birlik" }, // NEW
  { de: "Zehner", tr: "onluk" }, // NEW
  { de: "Hunderter", tr: "yüzlük" }, // NEW
  { de: "Tausender", tr: "binlik" }, // NEW
] as const;
// Turkish: "birler evi" takes -ne, -nde, -nden (evine, evinde, evinden).
const HOUSE = [
  { de: "Einerhaus", tr: "birler evi" }, // NEW
  { de: "Zehnerhaus", tr: "onlar evi" }, // NEW
  { de: "Hunderterhaus", tr: "yüzler evi" }, // NEW
  { de: "Tausenderhaus", tr: "binler evi" }, // NEW
] as const;
const ONE = [
  { de: "einen Würfel", tr: "bir küp" }, // NEW
  { de: "einen Zehnerstab", tr: "bir onluk çubuk" }, // NEW
  { de: "eine Hunderterplatte", tr: "bir yüzlük plaka" }, // NEW
  { de: "einen Tausenderblock", tr: "bir binlik blok" }, // NEW
] as const;
const BUNDLED = [
  { de: "Aus 10 Würfeln wird ein Zehnerstab.", tr: "10 küp bir onluk çubuk oldu." }, // NEW
  { de: "Aus 10 Zehnerstäben wird eine Hunderterplatte.", tr: "10 onluk çubuk bir yüzlük plaka oldu." }, // NEW
  { de: "Aus 10 Hunderterplatten wird ein Tausenderblock.", tr: "10 yüzlük plaka bir binlik blok oldu." }, // NEW
] as const;
const OPENED = [
  { de: "Der Zehnerstab geht auf: 10 Würfel!", tr: "Onluk çubuk açıldı: 10 küp!" }, // NEW
  { de: "Die Hunderterplatte geht auf: 10 Zehnerstäbe!", tr: "Yüzlük plaka açıldı: 10 onluk çubuk!" }, // NEW
  { de: "Der Tausenderblock geht auf: 10 Hunderterplatten!", tr: "Binlik blok açıldı: 10 yüzlük plaka!" }, // NEW
] as const;

// X01 money street, place 0 to 3. Shown and read by screen readers only, never spoken.
const M_HOUSE = [
  { de: "Rappenhaus", tr: "kuruş evi" }, // NEW
  { de: "Frankenhaus", tr: "lira evi" }, // NEW
  { de: "Zehnerhaus", tr: "onlar evi" }, // NEW
  { de: "Hunderterhaus", tr: "yüzler evi" }, // NEW
] as const;
const M_NAME = [
  { de: "Zehnräppler", tr: "on kuruşluk" }, // NEW
  { de: "Franken", tr: "lira" }, // NEW
  { de: "Zehner", tr: "onluk" }, // NEW
  { de: "Hunderter", tr: "yüzlük" }, // NEW
] as const;
const M_PIECE = [
  { de: ["Zehnräppler", "Zehnräppler"], tr: "on kuruşluk" }, // NEW
  { de: ["Frankenstück", "Frankenstücke"], tr: "bir liralık" }, // NEW
  { de: ["Zehnernote", "Zehnernoten"], tr: "on liralık" }, // NEW
  { de: ["Hunderternote", "Hunderternoten"], tr: "yüz liralık" }, // NEW
] as const;
const M_ONE = ["ein Zehnräppler", "ein Frankenstück", "eine Zehnernote", "eine Hunderternote"] as const;
const mPieces = (p: number, n: number): Bi => count(n, pick(M_PIECE, p));
/** Amounts are in units of 10 Rappen (10 kuruş). */
const mWords = (n: number): Bi => ({ de: moneyWords("de", n * 10), tr: moneyWords("tr", n * 10) });

const U = (p: number): Bi => pick(UNIT, p);
const H = (p: number): Bi => pick(HOUSE, p);
const opDe = (op: Op): string => (op === "+" ? "plus" : "minus");
const opTr = (op: Op): string => (op === "+" ? "artı" : "eksi");

export const T = {
  title: { de: "Die Zahlenstrasse", tr: "Sayı Sokağı" }, // NEW
  unit: U,
  house: H,
  value: (p: number): string => String(10 ** p),

  // Scene: the street
  intro: {
    de: "Miau! Ich wohne in einer besonderen Strasse. Hier wohnen Zahlen! Komm, ich zeig sie dir.",
    tr: "Miyav! Çok özel bir sokakta oturuyorum. Burada sayılar oturuyor! Gel, sana göstereyim.",
  }, // NEW
  scene: {
    de: "Vier Häuser stehen nebeneinander. Zusammen sind sie die Zahl 1234. Klick auf ein Haus, dann zählen wir, wer darin wohnt. Fang rechts an, beim Einerhaus!",
    tr: "Dört ev yan yana duruyor. Hepsi birlikte 1234 sayısını oluşturuyor. Bir eve tıkla, içinde kim oturuyor birlikte sayalım. Sağdan, birler evinden başla!",
  }, // NEW
  visitHint: { de: "Klick auf das Einerhaus ganz rechts.", tr: "En sağdaki birler evine tıkla." }, // NEW
  visitHintMore: { de: "Klick auf das nächste Haus.", tr: "Sıradaki eve tıkla." }, // NEW
  houseInfo: [
    {
      de: "Das Einerhaus. Hier wohnen einzelne Würfel. Jeder ist 1 wert. Es sind 4.",
      tr: "Birler evi. Burada tek tek küpler oturuyor. Her biri 1 değerinde. 4 tane var.",
    }, // NEW
    {
      de: "Das Zehnerhaus. Ein Stab sind 10 Würfel zusammen. 3 Stäbe sind 30.",
      tr: "Onlar evi. Bir çubuk, 10 küpün birleşmiş hâli. 3 çubuk 30 eder.",
    }, // NEW
    {
      de: "Das Hunderterhaus. Eine Platte sind 10 Stäbe, also 100. 2 Platten sind 200.",
      tr: "Yüzler evi. Bir plaka 10 çubuktur, yani 100. 2 plaka 200 eder.",
    }, // NEW
    {
      de: "Das Tausenderhaus. Ein Block sind 10 Platten, also 1000.",
      tr: "Binler evi. Bir blok 10 plakadır, yani 1000.",
    }, // NEW
  ] as const,
  rule: {
    de: "Merk dir: In jedem Haus wohnen höchstens 9. Jedes Haus ist zehnmal so viel wert wie sein Nachbar rechts: 1, 10, 100, 1000. Das sind die Zehnerpotenzen.",
    tr: "Unutma: Her evde en çok 9 tane oturur. Her ev, sağdaki komşusunun 10 katı değerindedir: 1, 10, 100, 1000. Bunlar 10'un kuvvetleri.",
  }, // NEW
  next: { de: "Weiter", tr: "Devam" }, // NEW

  // Between the worked sums
  addDone: {
    de: "Siehst du? Die kleinen Einsen in der Rechnung sind die Bündel, die zum Nachbarn gezogen sind. Jetzt das Umgekehrte: Minus!",
    tr: "Gördün mü? İşlemdeki küçük 1'ler, komşuya taşınan demetler. Şimdi tersini yapalım: Çıkarma!",
  }, // NEW
  sub1Done: {
    de: "Das Hunderterhaus hatte zu wenig. Der Nachbar hat einen Block gebracht. Der ist aufgegangen: 10 Platten! Jetzt rechne ich einmal ganz allein. Schau zu!",
    tr: "Yüzler evinde az vardı. Komşu bir blok getirdi, blok açıldı: 10 plaka! Şimdi bir de ben tek başıma hesaplayayım. İzle!",
  }, // NEW

  // KI-tty on purpose the other way round
  claim: {
    de: "1234 minus 567. Ich bin schnell: In jedem Haus nehme ich die kleinere Ziffer von der grösseren. 7 und 4 gibt 3, 6 und 3 gibt 3, 5 und 2 gibt 3. Also 1333!",
    tr: "1234 eksi 567. Ben hızlıyım: Her evde küçük rakamı büyükten çıkarıyorum. 7 ile 4, 3 eder. 6 ile 3, 3 eder. 5 ile 2, 3 eder. Yani 1333!",
  }, // NEW
  claimAsk: { de: "Stimmt das? Du entscheidest: Klick auf Ja oder Nein.", tr: "Doğru mu? Sen karar ver: Evet'e ya da Hayır'a tıkla." }, // NEW
  decideHint: { de: "Stimmt 1333? Klick auf Ja oder Nein.", tr: "1333 doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
  whyHint: { de: "Klick auf die Karte, die stimmt.", tr: "Doğru olan karta tıkla." }, // NEW
  pickAgain: { de: "Wähl noch eine Karte.", tr: "Bir kart daha seç." }, // NEW
  yes: { de: "Ja, stimmt", tr: "Evet, doğru" }, // NEW
  no: { de: "Nein, stimmt nicht", tr: "Hayır, doğru değil" }, // NEW neg-ok: her answer to KI-tty's claim
  gentleYes: {
    de: "Hmm, schauen wir ins Einerhaus. Zähl mit!",
    tr: "Hmm, birler evine bakalım. Benimle say!",
  }, // NEW
  gentleYesAfter: {
    de: "4 Würfel. Das Einerhaus muss aber 7 hergeben. Geht das einfach so? Schau gut und wähl noch einmal.",
    tr: "4 küp. Ama birler evi 7 vermeli. Bu öylece olur mu? İyi bak ve bir daha seç.",
  }, // NEW
  caught: { de: "Du hast recht, da habe ich mich vertan!", tr: "Haklısın, burada yanılmışım!" }, // NEW
  whyA: {
    de: "Das Einerhaus hat nur 4 und muss 7 hergeben. Es muss zuerst den Nachbarn fragen.",
    tr: "Birler evinde sadece 4 var ama 7 vermesi lazım. Önce komşusuna sormalı.",
  }, // NEW
  whyB: {
    de: "Minus geht hier gar nicht. Die Zahl unten ist zu gross.", // neg-ok: wrong reason card
    tr: "Burada çıkarma hiç olmaz. Alttaki sayı çok büyük.", // neg-ok: wrong reason card
  }, // NEW
  whyC: {
    de: "Oben und unten darf man tauschen. 4 weg von 7 ist dasselbe wie 7 weg von 4.",
    tr: "Üsttekiyle alttakinin yeri değişebilir. 7'den 4 çıkarmak, 4'ten 7 çıkarmakla aynı.",
  }, // NEW
  gentleB: {
    de: "Hmm, 567 ist kleiner als 1234. Das geht schon! Nur das Einerhaus allein hat zu wenig. Schau, sein Nachbar hat 3 Stäbe.",
    tr: "Hmm, 567, 1234'ten küçük. Bu olur! Sadece birler evinde az var. Bak, komşusunda 3 çubuk var.",
  }, // NEW
  gentleC: {
    de: "Hmm, tauschen darf man beim Plus. Beim Minus bleibt die obere Zahl oben, und sie wohnt in den Häusern. Zähl mit: Im Einerhaus wohnen 4.",
    tr: "Hmm, yer değiştirmek toplamada olur. Çıkarmada üstteki sayı üstte kalır ve evlerde oturur. Say bakalım: Birler evinde 4 var.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! Beim Minus bleibt jede Ziffer an ihrem Platz. Wenn ein Haus zu wenig hat, fragt es den Nachbarn. Machen wir es richtig, du und ich!",
    tr: "Mır mır! Bildin! Çıkarmada her rakam yerinde kalır. Bir evde az varsa komşusuna sorar. Hadi doğrusunu birlikte yapalım!",
  }, // NEW

  // The idea and what it is good for
  idea: {
    de: "Das ist die Idee: Ein Haus hat höchstens 9. Zehn werden gebündelt und ziehen zum Nachbarn links. Hat ein Haus zu wenig, bringt der Nachbar ein Bündel. Das Bündel geht auf: zehn Teile!",
    tr: "Fikir şu: Bir evde en çok 9 olur. On tane bir demet olur ve soldaki komşuya taşınır. Bir evde az varsa, komşu bir demet getirir. Demet açılır: on parça!",
  }, // NEW
  useful: {
    de: "So rechnest du jede grosse Rechnung. Beim Geld ist es gleich: Zehn 1-Franken-Stücke tauschst du gegen eine 10-Franken-Note. Und ein Taschenrechner macht innen drin genau das: Stelle für Stelle zum Nachbarn weitergeben, nur blitzschnell.",
    tr: "Her büyük işlemi böyle yaparsın. Parada da aynı: On tane 1 liralık bozuk parayı bir 10 liralık banknotla değiştirirsin. Hesap makinesi de içinde tam bunu yapar: Basamak basamak komşuya aktarır, hem de şimşek gibi hızlı.",
  }, // NEW
  menu: {
    de: "Such dir eine Rechnung aus! Bei Minus und bei Plus geht es von leicht nach schwer. Oder übe mit neuen Zahlen.",
    tr: "Bir işlem seç! Eksi de artı da kolaydan zora doğru gidiyor. Ya da yeni sayılarla alıştırma yap.",
  }, // NEW
  menuTitle: { de: "Noch mehr Nachbarn", tr: "Daha çok komşu" }, // NEW
  menuHint: { de: "Klick auf eine Rechnung.", tr: "Bir işleme tıkla." }, // NEW
  clickNext: { de: "Klick auf «Weiter».", tr: "«Devam» düğmesine tıkla." }, // NEW
  easy: { de: "leicht", tr: "kolay" }, // NEW
  hard: { de: "schwer", tr: "zor" }, // NEW
  back: { de: "Zur Auswahl", tr: "Seçime dön" }, // NEW
  nextExample: { de: "Nächste Rechnung", tr: "Sonraki işlem" }, // NEW
  /** Said when an extra example opens, keyed "a op b". */
  extraIntro: {
    "1234−213": {
      de: "1234 minus 213. Schau gut: Hat jedes Haus genug zum Hergeben? Dann rechnet jedes Haus allein.",
      tr: "1234 eksi 213. İyi bak: Her evde vermeye yetecek kadar var mı? O zaman her ev kendi başına hesaplar.",
    }, // NEW
    "123−14": {
      de: "123 minus 14. Das Einerhaus hat 3 und muss 4 hergeben. Der Nachbar im Zehnerhaus hilft.",
      tr: "123 eksi 14. Birler evinde 3 var ama 4 vermesi lazım. Onlar evindeki komşu yardım edecek.",
    }, // NEW
    "245−68": {
      de: "245 minus 68. Hier fragen zwei Häuser nacheinander ihren Nachbarn.",
      tr: "245 eksi 68. Burada iki ev art arda komşusuna soruyor.",
    }, // NEW
    "500−123": {
      de: "500 minus 123. Der Nachbar ist leer! Er fragt zuerst seinen eigenen Nachbarn.",
      tr: "500 eksi 123. Komşu boş! Önce o da kendi komşusuna soruyor.",
    }, // NEW
    "1234−534": {
      de: "1234 minus 534. Diesmal hat das Hunderterhaus zu wenig.",
      tr: "1234 eksi 534. Bu sefer yüzler evinde az var.",
    }, // NEW
    "1234−567": {
      de: "1234 minus 567. Bei dieser Rechnung habe ich mich vertan. Jetzt machst du sie!",
      tr: "1234 eksi 567. Bu işlemde ben yanılmıştım. Şimdi sen yap!",
    }, // NEW
    "1000−1": {
      de: "1000 minus 1. Das Einerhaus ist leer und muss 1 hergeben. Und alle Nachbarn bis zum Tausenderhaus sind auch leer!",
      tr: "1000 eksi 1. Birler evi boş ama 1 vermesi lazım. Binler evine kadar bütün komşular da boş!",
    }, // NEW
    "2003−1456": {
      de: "2003 minus 1456. Zwei leere Häuser in der Mitte und viel zu tun!",
      tr: "2003 eksi 1456. Ortada iki boş ev ve yapacak çok iş var!",
    }, // NEW
    "58+67": {
      de: "58 plus 67. Zweimal werden 10 gebündelt.",
      tr: "58 artı 67. İki kere 10'u demet yapacağız.",
    }, // NEW
    "123+89": {
      de: "123 plus 89. Die kennst du schon. Diesmal rechnest du sie allein.",
      tr: "123 artı 89. Bunu biliyorsun. Bu sefer kendin hesapla.",
    }, // NEW
    "478+356": {
      de: "478 plus 356. Zwei Häuser hintereinander bekommen ein Bündel.",
      tr: "478 artı 356. Art arda iki ev bir demet alıyor.",
    }, // NEW
    "999+1": {
      de: "999 plus 1. Achtung, eine Kette: Ein Bündel schiebt das nächste an!",
      tr: "999 artı 1. Dikkat, bir zincir: Bir demet bir sonrakini itiyor!",
    }, // NEW
    "4567+2845": {
      de: "4567 plus 2845. Vier Häuser und viele Bündel!",
      tr: "4567 artı 2845. Dört ev ve bir sürü demet!",
    }, // NEW
  } as Readonly<Record<string, Bi>>,
  extraDone: {
    de: "Toll gemacht! Klick auf «Nächste Rechnung». Oder geh zurück zur Auswahl.",
    tr: "Harika! «Sonraki işlem» düğmesine tıkla. Ya da seçime geri dön.",
  }, // NEW
  extraDoneLast: {
    de: "Toll gemacht! Das war die letzte Rechnung. Klick auf «Jetzt üben», dann gibt es neue Zahlen.",
    tr: "Harika! Bu son işlemdi. «Şimdi dene» düğmesine tıkla, yeni sayılar gelsin.",
  }, // NEW
  rightDone: {
    de: "Siehst du? Es gibt 667. Die Nachbarn haben geholfen.",
    tr: "Gördün mü? Sonuç 667. Komşular yardım etti.",
  }, // NEW
  ideaLabel: {
    de: "10 Würfel sind ein Zehnerstab, 10 Zehnerstäbe sind eine Hunderterplatte, 10 Hunderterplatten sind ein Tausenderblock.",
    tr: "10 küp bir onluk çubuk, 10 onluk çubuk bir yüzlük plaka, 10 yüzlük plaka bir binlik blok eder.",
  }, // NEW
  notThere: { de: "Hmm, das gehört woanders hin.", tr: "Hmm, bu başka bir yere gidiyor." }, // NEW
  payTo: {
    de: "Die Teile gehören in die Tasche über dem Haus mit dem gelben Rand.",
    tr: "Parçalar, sarı çerçeveli evin üstündeki keseye gidiyor.",
  }, // NEW
  // KI-tty shows the new move once herself
  watch: { de: "Das ist neu. Schau zu, ich zeige es dir.", tr: "Bu yeni. İzle, sana göstereyim." }, // NEW
  yourTurn: { de: "Jetzt du! Beim nächsten Mal machst du es genauso.", tr: "Şimdi sen! Bir dahaki sefere sen de aynısını yap." }, // NEW
  opPlus: { de: "Plus", tr: "Artı" }, // NEW
  opMinus: { de: "Minus", tr: "Eksi" }, // NEW
  pNew: { de: "Neue Zahlen!", tr: "Yeni sayılar!" }, // NEW
  pChoose: { de: "Plus oder Minus? Du wählst.", tr: "Artı mı, eksi mi? Sen seç." }, // NEW

  // The steps, for every sum. Lines keyed by place p (0 Einer .. 3 Tausender) are variants, said
  // with pick(T.line, p); the written sum and the houses show the numbers.
  startPlus: {
    de: "Eine Plus-Rechnung! Die obere Zahl wohnt in den Häusern, die untere wartet oben im Wagen. Wir fangen rechts an, beim Einerhaus.",
    tr: "Bir toplama işlemi! Üstteki sayı evlerde oturuyor, alttaki yukarıda arabada bekliyor. Sağdan, birler evinden başlıyoruz.",
  }, // NEW
  startMinus: {
    de: "Eine Minus-Rechnung! Die obere Zahl wohnt in den Häusern. Oben steht, was jedes Haus hergeben muss. Wir fangen rechts an, beim Einerhaus.",
    tr: "Bir çıkarma işlemi! Üstteki sayı evlerde oturuyor. Yukarıda her evin ne vermesi gerektiği yazıyor. Sağdan, birler evinden başlıyoruz.",
  }, // NEW
  bring: variants([0, 1, 2, 3], (p) => ({ de: `Fahr den Wagen ins ${H(p).de}.`, tr: `Arabayı ${H(p).tr}ne taşı.` })), // NEW
  // Sums stay at most 9999, so a house overflows only up to the Hunderterhaus.
  over: variants([0, 1, 2], (p) => ({
    de: `Jetzt wohnen 10 oder mehr im ${H(p).de}. Höchstens 9 passen hinein. Bündle 10 zusammen!`,
    tr: `Şimdi ${H(p).tr}nde 10 ya da daha fazla var. En çok 9 sığar. 10 tanesini bir demet yap!`,
  })), // NEW
  carryGo: variants([0, 1, 2], (p) => ({
    de: `${pick(BUNDLED, p).de} Bring das Bündel zum Nachbarn links, ins ${H(p + 1).de}.`,
    tr: `${pick(BUNDLED, p).tr} Demeti soldaki komşuya, ${H(p + 1).tr}ne götür.`,
  })), // NEW
  carryTo: variants([0, 1, 2], (p) => ({
    de: `Das Bündel gehört ins ${H(p + 1).de}, links daneben.`,
    tr: `Demet soldaki ${H(p + 1).tr}ne gidiyor.`,
  })), // NEW
  // KI-tty's demos run once each, in step add (123 + 89, ones) and step sub1 (1234 - 534, from the thousands).
  demoCarry: {
    de: "Aus 10 Würfeln wird ein Zehnerstab. Ich bringe das Bündel zum Nachbarn links, ins Zehnerhaus.",
    tr: "10 küp bir onluk çubuk oldu. Demeti soldaki komşuya, onlar evine götürüyorum.",
  }, // NEW
  demoBorrow: {
    de: "Ich hole einen Tausenderblock aus dem Tausenderhaus ins Hunderterhaus. Jetzt mache ich das Bündel auf.",
    tr: "Binler evinden yüzler evine bir binlik blok getiriyorum. Şimdi açıyorum.",
  }, // NEW
  carried: {
    de: "Der Nachbar hat das Bündel. Seine kleine 1 steht jetzt in der Rechnung.",
    tr: "Komşu demeti aldı. Onun küçük 1'i şimdi işlemde yazıyor.",
  }, // NEW
  digitAsk: variants([0, 1, 2, 3], (p) => ({ de: `Schau ins ${H(p).de}. Welche Ziffer schreibst du?`, tr: `${cap(H(p).tr)}ne bak. Hangi rakamı yazarsın?` })), // NEW
  digitRight: { de: "Ja, genau!", tr: "Evet, doğru!" }, // NEW
  digitGentle: variants([0, 1, 2, 3], (p) => ({
    de: `Hmm, zählen wir zusammen, was im ${H(p).de} wohnt.`,
    tr: `Hmm, ${H(p).tr}nde ne var, birlikte sayalım.`,
  })), // NEW
  counted: variants([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], (n) =>
    n === 0 ? { de: "Es ist leer: 0.", tr: "Boş: 0." } : { de: `Es ${sein(n)} ${n}.`, tr: `${n} tane.` },
  ), // NEW
  need: variants([0, 1, 2], (p) => ({
    de: `Das ${H(p).de} hat weniger, als es hergeben muss. Es fragt den Nachbarn links.`,
    tr: `${cap(H(p).tr)}nde vermesi gerekenden az var. Soldaki komşusuna soruyor.`,
  })), // NEW
  // Keyed p * 10 + from: only (0, 2), (0, 3) and (1, 3) occur.
  empty: variants([2, 3, 13], (v) => {
    const p = Math.floor(v / 10);
    const from = v % 10;
    return {
      de: `Oh, das ${H(p + 1).de} ist leer!${from > p + 2 ? ` Das ${H(p + 2).de} auch!` : ""} Es muss zuerst seinen eigenen Nachbarn fragen: das ${H(from).de}.`,
      tr: `Aa, ${H(p + 1).tr} boş!${from > p + 2 ? ` ${cap(H(p + 2).tr)} de boş!` : ""} Önce o da kendi komşusuna sormalı: ${H(from).tr}.`, // num-ok: a house name ending in "evi", so "de"
    };
  }), // NEW
  borrowGo: variants([1, 2, 3], (from) => ({
    de: `Bring ${pick(ONE, from).de} aus dem ${H(from).de} ins ${H(from - 1).de}.`,
    tr: `${cap(H(from).tr)}nden ${H(from - 1).tr}ne ${pick(ONE, from).tr} getir.`,
  })), // NEW
  openGo: variants([0, 1, 2], (at) => ({ de: `Mach das Bündel im ${H(at).de} auf!`, tr: `${cap(H(at).tr)}ndeki demeti aç!` })), // NEW
  opened: variants([0, 1, 2], (at) => pick(OPENED, at)),
  payGo: variants([0, 1, 2, 3], (p) => ({
    de: `Das ${H(p).de} hat genug. Gib die Teile in die Tasche oben.`,
    tr: `${cap(H(p).tr)}nde yeterince var. Parçaları yukarıdaki keseye koy.`,
  })), // NEW
  leadZero: variants([1, 2, 3], (p) => ({
    de: `Das ${H(p).de} ist leer. Eine 0 ganz vorne lassen wir weg.`,
    tr: `${cap(H(p).tr)} boş. En baştaki 0'ı atlarız.`,
  })), // NEW
  done: {
    de: "Fertig! Das Ergebnis steht jetzt unten in der Rechnung. Die Häuser und die Rechnung sagen dasselbe.",
    tr: "Bitti! Sonuç şimdi işlemin altında yazıyor. Evler ve yazılı işlem aynı şeyi söylüyor.",
  }, // NEW

  // What to do now, under the street
  hint: {
    bring: { de: "Zieh den Wagen ins Haus mit dem gelben Rand. Oder klick ihn an.", tr: "Arabayı sarı çerçeveli eve sürükle. Ya da üstüne tıkla." }, // NEW
    bundle: { de: "Klick auf «10 bündeln» unter dem Haus.", tr: "Evin altındaki «10'u demet yap» düğmesine tıkla." }, // NEW
    carry: { de: "Zieh das Bündel ins Haus links. Oder klick es an.", tr: "Demeti soldaki eve sürükle. Ya da üstüne tıkla." }, // NEW
    borrow: { de: "Zieh das Bündel ins Haus rechts daneben. Oder klick es an.", tr: "Demeti sağdaki eve sürükle. Ya da üstüne tıkla." }, // NEW
    open: { de: "Klick auf «aufmachen» unter dem Haus.", tr: "Evin altındaki «aç» düğmesine tıkla." }, // NEW
    pay: { de: "Zieh die Teile in die Tasche über dem Haus. Oder klick sie an.", tr: "Parçaları evin üstündeki keseye sürükle. Ya da üstlerine tıkla." }, // NEW
    digit: { de: "Klick auf die Ziffer, die oben am Haus mit dem gelben Rand steht.", tr: "Sarı çerçeveli evin üstünde yazan rakama tıkla." }, // NEW
  },
  // KI-tty's "Was soll ich tun?" button
  help: {
    intro: { de: "Klick auf den Knopf «Los geht's!». Dann zeige ich dir meine Strasse.", tr: "«Hadi başlayalım!» düğmesine tıkla. Sonra sana sokağımı göstereceğim." }, // NEW
    street: {
      de: "Hier stehen vier Häuser. Klick auf ein Haus, dann zählen wir zusammen, wer darin wohnt. Fang rechts beim Einerhaus an.",
      tr: "Burada dört ev var. Bir eve tıkla, içinde kim oturuyor birlikte sayalım. Sağdaki birler evinden başla.",
    }, // NEW
    decide: {
      de: "Ich habe 1333 gerechnet. Stimmt das? Du entscheidest. Klick auf «Ja, stimmt» oder auf «Nein, stimmt nicht».", // neg-ok: quotes the answer button
      tr: "Ben 1333 buldum. Doğru mu? Sen karar ver. «Evet, doğru» ya da «Hayır, doğru değil» düğmesine tıkla.", // neg-ok: quotes the answer button
    }, // NEW
    why: {
      de: "Unten liegen Karten mit Gründen. Welche erklärt, wo ich mich bei 1333 vertan habe? Klick auf die Karte, die du richtig findest.",
      tr: "Aşağıda sebep kartları var. Hangisi 1333'te nerede yanıldığımı açıklıyor? Doğru bulduğun karta tıkla.",
    }, // NEW
    idea: { de: "Hör gut zu, ich erkläre die Idee. Danach klick auf «Weiter».", tr: "İyi dinle, fikri anlatıyorum. Sonra «Devam» düğmesine tıkla." }, // NEW
    menu: {
      de: "Hier sind viele Rechnungen. Oben Minus, unten Plus. Die ersten sind leicht, die letzten schwer. Klick auf eine Rechnung. Oder klick auf «Jetzt üben».",
      tr: "Burada bir sürü işlem var. Üstte eksi, altta artı. İlk işlemler kolay, son işlemler zor. Bir işleme tıkla. Ya da «Şimdi dene» düğmesine tıkla.",
    }, // NEW
    practice: { de: "Rechne in den Häusern, wie vorher. Mit den Knöpfen Plus und Minus wählst du, was du rechnest.", tr: "Evlerde hesapla, önceki gibi. Artı ve eksi düğmeleriyle ne hesaplayacağını seçersin." }, // NEW
    next: { de: "Fertig! Klick auf «Weiter».", tr: "Bitti! «Devam» düğmesine tıkla." }, // NEW
    extraDone: {
      de: "Diese Rechnung ist fertig. Klick auf «Nächste Rechnung». Oder klick auf «Zur Auswahl» und such dir eine aus.",
      tr: "Bu işlem bitti. «Sonraki işlem» düğmesine tıkla. Ya da «Seçime dön» düğmesine tıkla ve bir tane seç.",
    }, // NEW
    extraLast: { de: "Das war die letzte Rechnung. Klick auf «Jetzt üben», dann gibt es neue Zahlen.", tr: "Bu son işlemdi. «Şimdi dene» düğmesine tıkla, yeni sayılar gelsin." }, // NEW
    practiceDone: {
      de: "Fertig! Klick auf «Nochmal», dann gibt es neue Zahlen. Oder auf «Steiler», dann wird es schwerer.",
      tr: "Bitti! «Bir daha» düğmesine tıkla, yeni sayılar gelsin. Ya da «Daha zor» düğmesine tıkla, o zaman zorlaşır.",
    }, // NEW
    bring: {
      de: "Oben steht ein Wagen mit Teilen. Zieh den Wagen in das Haus mit dem gelben Rand darunter. Oder klick einfach auf den Wagen.",
      tr: "Yukarıda içinde parçalar olan bir araba var. Arabayı altındaki, sarı çerçeveli eve sürükle. Ya da sadece arabaya tıkla.",
    }, // NEW
    bundle: {
      de: "Im Haus mit dem gelben Rand wohnen jetzt 10 oder mehr. Das sind zu viele. Klick auf den gelben Knopf «10 bündeln» unter dem Haus.",
      tr: "Sarı çerçeveli evde şimdi 10 ya da daha fazla var. Bu çok fazla. Evin altındaki sarı «10'u demet yap» düğmesine tıkla.",
    }, // NEW
    carry: {
      de: "Unter dem Haus liegt jetzt ein Bündel. Zieh es ins Haus links daneben. Oder klick einfach auf das Bündel.",
      tr: "Evin altında şimdi bir demet var. Onu soldaki eve sürükle. Ya da sadece demete tıkla.",
    }, // NEW
    borrow: {
      de: "Ein Nachbarhaus gibt ein Bündel her. Es liegt unter dem Nachbarhaus. Zieh es ins Haus rechts daneben, oder klick einfach darauf.",
      tr: "Bir komşu ev bir demet veriyor. Demet komşu evin altında. Onu sağdaki eve sürükle ya da sadece üstüne tıkla.",
    }, // NEW
    open: {
      de: "Das Bündel ist angekommen. Klick auf den gelben Knopf «aufmachen» unter dem Haus. Dann wird es zu 10 kleineren Teilen.",
      tr: "Demet geldi. Evin altındaki sarı «aç» düğmesine tıkla. O zaman 10 küçük parçaya dönüşür.",
    }, // NEW
    pay: {
      de: "Über dem Haus mit dem gelben Rand hängt eine Tasche. Zieh die Teile unter dem Haus in die Tasche. Oder klick einfach auf die Teile.",
      tr: "Sarı çerçeveli evin üstünde bir kese asılı. Evin altındaki parçaları keseye sürükle. Ya da sadece parçalara tıkla.",
    }, // NEW
    digit: {
      de: "Wie viele wohnen im Haus mit dem gelben Rand? Die grosse Zahl oben am Haus sagt es dir. Klick auf dieselbe Ziffer bei den Zahlenknöpfen.",
      tr: "Sarı çerçeveli evde kaç tane oturuyor? Evin üstündeki büyük sayı bunu söylüyor. Rakam düğmelerinde aynı rakama tıkla.",
    }, // NEW
  },
  bundleBtn: { de: "10 bündeln", tr: "10'u demet yap" }, // NEW
  openBtn: { de: "aufmachen", tr: "aç" }, // NEW

  // Read by screen readers
  houseLabel: (p: number, n: number): Bi => ({
    de: `${H(p).de}: ${n} ${U(p).de}. Klick zum Zählen.`,
    tr: `${cap(H(p).tr)}: ${n} ${U(p).tr}. Saymak için tıkla.`,
  }), // NEW
  cartLabel: (p: number, n: number): Bi => ({ de: `Wagen mit ${n} ${U(p).de}`, tr: `Arabada ${n} ${U(p).tr}` }), // NEW
  bagLabel: (p: number, n: number): Bi => ({ de: `Tasche: ${n} ${U(p).de} hergeben`, tr: `Kese: ${n} ${U(p).tr} verilecek` }), // NEW
  bundleLabel: (p: number): Bi => ({ de: `Bündel: 1 ${U(p).de}`, tr: `Demet: 1 ${U(p).tr}` }), // NEW
  payLabel: (p: number, n: number): Bi => ({ de: `${n} ${U(p).de} zum Hergeben`, tr: `Verilecek ${n} ${U(p).tr}` }), // NEW
  digitsLabel: { de: "Ziffern", tr: "Rakamlar" }, // NEW
  sumLabel: (a: number, b: number, op: Op): Bi => ({
    de: `Rechnung: ${a} ${opDe(op)} ${b}`,
    tr: `İşlem: ${a} ${opTr(op)} ${b}`,
  }), // NEW

  // X01: the money street in the practice step (script-X01, cue ids x01.<moment>.<name>). Reused keys stay above.
  money: {
    choose: {
      blocks: { de: "Würfel", tr: "Küpler" }, // NEW
      money: { de: "Geld", tr: "Para" }, // NEW
      head: { de: "Nur im Kopf", tr: "Kafadan" }, // NEW
      ask: { de: "Würfel oder Geld? Plus oder Minus? Du wählst.", tr: "Küp mü, para mı? Artı mı, eksi mi? Sen seç." }, // NEW
      help: {
        de: "Rechne in den Häusern, wie vorher. Über der Rechnung wählst du Würfel oder Geld. Mit Nur im Kopf rechnest du in Gedanken. Unten wählst du Plus oder Minus.",
        tr: "Evlerde hesapla, önceki gibi. İşlemin üstünde küp mü para mı seçersin. Kafadan düğmesiyle aklından hesaplarsın. Aşağıda artı mı eksi mi seçersin.",
      }, // NEW
    },
    look: {
      intro: {
        de: "Schau mal! Das ist meine Geldstrasse. Hier wohnt das Geld, das ich gespart habe: 30 Franken 50.",
        tr: "Şuna bak! Bu benim para sokağım. Kumbaramdaki para burada oturuyor: 30 lira 50 kuruş.",
      }, // NEW
      houses: {
        de: "Ganz rechts wohnen Zehnräppler. Dann Frankenstücke, dann Zehnernoten, dann Hunderternoten. Klick auf ein Haus, dann zählen wir.",
        tr: "En sağda on kuruşluklar oturuyor. Sonra bir liralıklar, sonra on liralıklar, sonra yüz liralıklar. Bir eve tıkla, birlikte sayalım.",
      }, // NEW
      point: { de: "Der Punkt steht zwischen Frankenhaus und Rappenhaus.", tr: "Virgül, lira evi ile kuruş evi arasında duruyor." }, // NEW
      hint: { de: "Klick auf ein Haus. Oder klick auf Weiter.", tr: "Bir eve tıkla. Ya da Devam'a tıkla." }, // NEW
      help: {
        de: "Das ist meine Geldstrasse. Klick auf ein Haus, dann zählen wir das Geld darin. Bist du bereit, klick auf Weiter.",
        tr: "Bu benim para sokağım. Bir eve tıkla, içindeki parayı birlikte sayalım. Hazır olunca Devam'a tıkla.",
      }, // NEW
    },
    claim: {
      say: {
        de: "Ich kaufe ein Buch für 17 Franken 80. Im Kopf gerechnet bleiben mir 22 Franken 70. Meine drei Zehnernoten bleiben alle im Haus.",
        tr: "17 lira 80 kuruşa bir paket çıkartma alıyorum. Kafadan hesapladım: Bana 22 lira 70 kuruş kalıyor. Üç on liralığım da evde kalıyor.",
      }, // NEW
      noBtn: { de: "Nein, es ist anders", tr: "Hayır, farklı" }, // NEW
      hint: { de: "Stimmt 22 Franken 70? Klick auf Ja oder Nein.", tr: "22 lira 70 kuruş doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
      help: {
        de: "Ich habe 22 Franken 70 gerechnet. Stimmt das? Du entscheidest. Danach rechnen wir in den Häusern nach.",
        tr: "Ben 22 lira 70 kuruş buldum. Doğru mu? Sen karar ver. Sonra evlerde birlikte kontrol ederiz.",
      }, // NEW
      yes: { de: "Gut, dann rechnen wir es zusammen nach. Ich bin gespannt!", tr: "Peki, o zaman birlikte kontrol edelim. Çok merak ediyorum!" }, // NEW
      no: { de: "Hmm, dann rechnen wir in den Häusern nach. Die Häuser zeigen es uns.", tr: "Hmm, o zaman evlerde kontrol edelim. Evler bize gösterecek." }, // NEW
    },
    work: {
      startMinus: {
        de: "Wir bezahlen mit dem Geld aus den Häusern. Oben steht, was jedes Haus hergeben muss. Wir fangen rechts an, beim Rappenhaus.",
        tr: "Evlerdeki parayla ödüyoruz. Yukarıda her evin ne vermesi gerektiği yazıyor. Sağdan, kuruş evinden başlıyoruz.",
      }, // NEW
      startPlus: {
        de: "Neues Geld kommt dazu! Es wartet oben im Wagen. Wir fangen rechts an, beim Rappenhaus.",
        tr: "Yeni para geliyor! Yukarıda arabada bekliyor. Sağdan, kuruş evinden başlıyoruz.",
      }, // NEW
      bring: {
        0: { de: "Fahr den Wagen ins Rappenhaus.", tr: "Arabayı kuruş evine taşı." }, // NEW
        1: { de: "Fahr den Wagen ins Frankenhaus.", tr: "Arabayı lira evine taşı." }, // NEW
      },
      over: {
        0: { de: "Jetzt wohnen 10 oder mehr im Rappenhaus. Höchstens 9 passen hinein. Tausch 10 davon um!", tr: "Şimdi kuruş evinde 10 ya da daha fazla var. En çok 9 sığar. 10 tanesini değiştir!" }, // NEW
        1: { de: "Jetzt wohnen 10 oder mehr im Frankenhaus. Höchstens 9 passen hinein. Tausch 10 davon um!", tr: "Şimdi lira evinde 10 ya da daha fazla var. En çok 9 sığar. 10 tanesini değiştir!" }, // NEW
        2: { de: "Jetzt wohnen 10 oder mehr im Zehnerhaus. Höchstens 9 passen hinein. Tausch 10 davon um!", tr: "Şimdi onlar evinde 10 ya da daha fazla var. En çok 9 sığar. 10 tanesini değiştir!" }, // NEW
      },
      carryGo: {
        0: { de: "Aus 10 Zehnräpplern wird ein Frankenstück. Bring es zum Nachbarn links, ins Frankenhaus.", tr: "10 tane on kuruşluk, bir liralık oldu. Onu soldaki komşuya, lira evine götür." }, // NEW
        1: { de: "Aus 10 Frankenstücken wird eine Zehnernote. Bring sie zum Nachbarn links, ins Zehnerhaus.", tr: "10 tane bir liralık, bir on liralık oldu. Onu soldaki komşuya, onlar evine götür." }, // NEW
        2: { de: "Aus 10 Zehnernoten wird eine Hunderternote. Bring sie zum Nachbarn links, ins Hunderterhaus.", tr: "10 tane on liralık, bir yüz liralık oldu. Onu soldaki komşuya, yüzler evine götür." }, // NEW
      },
      carryTo: {
        0: { de: "Das Frankenstück gehört ins Frankenhaus, links daneben.", tr: "Bir liralık soldaki lira evine gidiyor." }, // NEW
        1: { de: "Die Zehnernote gehört ins Zehnerhaus, links daneben.", tr: "On liralık soldaki onlar evine gidiyor." }, // NEW
        2: { de: "Die Hunderternote gehört ins Hunderterhaus, links daneben.", tr: "Yüz liralık soldaki yüzler evine gidiyor." }, // NEW
      },
      carried: { de: "Der Nachbar hat das Geld. Seine kleine 1 steht jetzt in der Rechnung.", tr: "Komşu parayı aldı. Onun küçük 1'i şimdi işlemde yazıyor." }, // NEW
      digitAsk: {
        0: { de: "Schau ins Rappenhaus. Welche Ziffer schreibst du?", tr: "Kuruş evine bak. Hangi rakamı yazarsın?" }, // NEW
        1: { de: "Schau ins Frankenhaus. Welche Ziffer schreibst du?", tr: "Lira evine bak. Hangi rakamı yazarsın?" }, // NEW
      },
      digitGentle: {
        0: { de: "Hmm, zählen wir zusammen, was im Rappenhaus wohnt.", tr: "Hmm, kuruş evinde ne var, birlikte sayalım." }, // NEW
        1: { de: "Hmm, zählen wir zusammen, was im Frankenhaus wohnt.", tr: "Hmm, lira evinde ne var, birlikte sayalım." }, // NEW
      },
      need: {
        0: { de: "Das Rappenhaus hat weniger, als es hergeben muss. Es fragt den Nachbarn links.", tr: "Kuruş evinde vermesi gerekenden az var. Soldaki komşusuna soruyor." }, // NEW
        1: { de: "Das Frankenhaus hat weniger, als es hergeben muss. Es fragt den Nachbarn links.", tr: "Lira evinde vermesi gerekenden az var. Soldaki komşusuna soruyor." }, // NEW
      },
      // Keyed house * 10 + lender, as the block street's `empty`; key 13 reuses the block street's `empty` 2.
      empty: {
        2: { de: "Oh, das Frankenhaus ist leer! Es muss zuerst seinen eigenen Nachbarn fragen: das Zehnerhaus.", tr: "Aa, lira evi boş! Önce o da kendi komşusuna sormalı: onlar evi." }, // NEW
        3: { de: "Oh, das Frankenhaus ist leer! Das Zehnerhaus auch! Es muss zuerst seinen eigenen Nachbarn fragen: das Hunderterhaus.", tr: "Aa, lira evi boş! Onlar evi de boş! Önce o da kendi komşusuna sormalı: yüzler evi." }, // NEW
      },
      borrowGo: {
        1: { de: "Bring ein Frankenstück aus dem Frankenhaus ins Rappenhaus.", tr: "Lira evinden kuruş evine bir liralık getir." }, // NEW
        2: { de: "Bring eine Zehnernote aus dem Zehnerhaus ins Frankenhaus.", tr: "Onlar evinden lira evine bir on liralık getir." }, // NEW
        3: { de: "Bring eine Hunderternote aus dem Hunderterhaus ins Zehnerhaus.", tr: "Yüzler evinden onlar evine bir yüz liralık getir." }, // NEW
      },
      openGo: {
        0: { de: "Wechsle das Frankenstück im Rappenhaus!", tr: "Kuruş evindeki bir liralığı boz!" }, // NEW
        1: { de: "Wechsle die Zehnernote im Frankenhaus!", tr: "Lira evindeki on liralığı boz!" }, // NEW
        2: { de: "Wechsle die Hunderternote im Zehnerhaus!", tr: "Onlar evindeki yüz liralığı boz!" }, // NEW
      },
      opened: {
        0: { de: "Das Frankenstück ist gewechselt: 10 Zehnräppler!", tr: "Bir liralık bozuldu: 10 tane on kuruşluk!" }, // NEW
        1: { de: "Die Zehnernote ist gewechselt: 10 Frankenstücke!", tr: "On liralık bozuldu: 10 tane bir liralık!" }, // NEW
        2: { de: "Die Hunderternote ist gewechselt: 10 Zehnernoten!", tr: "Yüz liralık bozuldu: 10 tane on liralık!" }, // NEW
      },
      firstSwap: {
        de: "Gleich viel Geld, nur in kleineren Stücken. Ein Stück in jedem Haus ist zehnmal so viel wert wie ein Stück rechts daneben.",
        tr: "Para aynı, sadece daha küçük paralar hâlinde. Her evdeki bir parça, sağdaki evin bir parçasının 10 katı değerindedir.",
      }, // NEW
      payGo: {
        0: { de: "Das Rappenhaus hat genug. Gib das Geld in die Tasche oben.", tr: "Kuruş evinde yeterince var. Paraları yukarıdaki keseye koy." }, // NEW
        1: { de: "Das Frankenhaus hat genug. Gib das Geld in die Tasche oben.", tr: "Lira evinde yeterince var. Paraları yukarıdaki keseye koy." }, // NEW
      },
      hintSwap: { de: "Klick auf «10 umtauschen» unter dem Haus.", tr: "Evin altındaki «10'unu değiştir» düğmesine tıkla." }, // NEW
      hintOpen: { de: "Klick auf «wechseln» unter dem Haus.", tr: "Evin altındaki «boz» düğmesine tıkla." }, // NEW
      hintCarry: { de: "Zieh das Geld ins Haus links. Oder klick es an.", tr: "Parayı soldaki eve sürükle. Ya da üstüne tıkla." }, // NEW
      hintBorrow: { de: "Zieh das Geld ins Haus rechts daneben. Oder klick es an.", tr: "Parayı sağdaki eve sürükle. Ya da üstüne tıkla." }, // NEW
      helpSwap: {
        de: "Im Haus mit dem gelben Rand wohnen jetzt 10 oder mehr. Klick auf den gelben Knopf «10 umtauschen» unter dem Haus. Dann werden zehn Stücke zu einem grösseren.",
        tr: "Sarı çerçeveli evde şimdi 10 ya da daha fazla var. Evin altındaki sarı «10'unu değiştir» düğmesine tıkla. O zaman on parça tek bir büyük paraya döner.",
      }, // NEW
      helpOpen: {
        de: "Das Geld ist angekommen. Klick auf den gelben Knopf «wechseln» unter dem Haus. Dann wird es zu 10 kleineren Stücken.",
        tr: "Para geldi. Evin altındaki sarı «boz» düğmesine tıkla. O zaman 10 küçük paraya dönüşür.",
      }, // NEW
      helpCarry: {
        de: "Unter dem Haus liegt jetzt eine grössere Münze oder Note. Zieh sie ins Haus links daneben. Oder klick einfach darauf.",
        tr: "Evin altında şimdi daha büyük bir para var. Onu soldaki eve sürükle. Ya da sadece üstüne tıkla.",
      }, // NEW
      helpBorrow: {
        de: "Ein Nachbarhaus gibt Geld her. Es liegt unter dem Nachbarhaus. Zieh es ins Haus rechts daneben, oder klick einfach darauf.",
        tr: "Bir komşu ev para veriyor. Para komşu evin altında. Onu sağdaki eve sürükle ya da sadece üstüne tıkla.",
      }, // NEW
      btnSwap: { de: "10 umtauschen", tr: "10'unu değiştir" }, // NEW
      btnOpen: { de: "wechseln", tr: "boz" }, // NEW
    },
    check: {
      caught: {
        de: "Schnurr! Du hast recht. Die Häuser sagen 12 Franken 70. Das Zehnerhaus hat eine Note zum Wechseln hergegeben. Da habe ich mich vertan!",
        tr: "Mır mır! Haklısın. Evler 12 lira 70 kuruş diyor. Onlar evi bozdurmak için bir on liralık verdi. Yanılmışım!",
      }, // NEW
      found: {
        de: "Hmm, die Häuser sagen 12 Franken 70. Wo ist meine dritte Zehnernote? Das Zehnerhaus hat sie zum Wechseln hergegeben. Da habe ich mich vertan!",
        tr: "Hmm, evler 12 lira 70 kuruş diyor. Üçüncü on liralığım nerede? Onlar evi onu bozdurmak için verdi. Yanılmışım!",
      }, // NEW
    },
    again: {
      guess: { de: "Ich habe im Kopf gerechnet. Mein Ergebnis steht auf der Karte. Stimmt es? Klick auf Ja oder Nein.", tr: "Kafadan hesapladım. Sonucum kartta yazıyor. Doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
      hint: { de: "Stimmt meine Karte? Klick auf Ja oder Nein.", tr: "Kartım doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
      help: {
        de: "Auf meiner Karte steht mein Ergebnis aus dem Kopf. Stimmt es? Klick auf Ja oder Nein. Danach rechnen wir in den Häusern nach.",
        tr: "Kartımda kafadan bulduğum sonuç yazıyor. Doğru mu? Evet'e ya da Hayır'a tıkla. Sonra evlerde kontrol ederiz.",
      }, // NEW
      picked: { de: "Rechnen wir es in den Häusern nach!", tr: "Evlerde kontrol edelim!" }, // NEW
      caught: { de: "Du hast recht! Die Häuser sagen etwas anderes als meine Karte. Da habe ich mich vertan.", tr: "Haklısın! Evler kartımdan başka bir sonuç söylüyor. Yanılmışım." }, // NEW
      found: { de: "Hmm, die Häuser sagen etwas anderes als meine Karte. Gut, dass wir nachgerechnet haben. Da habe ich mich vertan!", tr: "Hmm, evler kartımdan başka bir sonuç söylüyor. İyi ki kontrol ettik. Yanılmışım!" }, // NEW
      agree: { de: "Schnurr! Die Häuser und meine Karte sagen dasselbe. Du hast genau hingeschaut!", tr: "Mır mır! Evler ve kartım aynı şeyi söylüyor. Çok iyi baktın!" }, // NEW
      surprise: {
        de: "Hmm, schau: Die Häuser und meine Karte sagen dasselbe. Diesmal stimmt meine Karte. Nachrechnen hilft immer!",
        tr: "Hmm, bak: Evler ve kartım aynı şeyi söylüyor. Bu sefer kartım doğru. Kontrol etmek hep işe yarar!",
      }, // NEW
    },
    steep: {
      claim: {
        de: "Papa hat 100 Franken 10. Ein Velohelm kostet 99 Franken 90. Ich weiss es: Die leeren Häuser bekommen zehn und behalten alle. Also bleiben 11 Franken 20!",
        tr: "Babamın 100 lira 10 kuruşu var. Bir kitap 99 lira 90 kuruş. Biliyorum: Boş evler on tane alır ve hepsini tutar. Yani 11 lira 20 kuruş kalır!",
      }, // NEW
      hint: { de: "Stimmt 11 Franken 20? Klick auf Ja oder Nein.", tr: "11 lira 20 kuruş doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
      help: {
        de: "Ich habe 11 Franken 20 gerechnet. Stimmt das? Du entscheidest. Danach rechnen wir in den Häusern nach.",
        tr: "Ben 11 lira 20 kuruş buldum. Doğru mu? Sen karar ver. Sonra evlerde birlikte kontrol ederiz.",
      }, // NEW
      chain: { de: "Siehst du? Wie viele Zehnernoten wohnen jetzt im Zehnerhaus? Klick auf das Haus.", tr: "Gördün mü? Onlar evinde şimdi kaç on liralık var? Eve tıkla." }, // NEW
      chainSaid: { de: "9! Es hat zehn bekommen und eine weitergegeben.", tr: "9! On tane aldı ve birini verdi." }, // NEW
      caught: {
        de: "Schnurr! Du hast recht. Die Häuser sagen 20 Rappen. Jedes leere Haus gibt ein Stück weiter und behält 9. Da habe ich mich vertan!",
        tr: "Mır mır! Haklısın. Evler 20 kuruş diyor. Her boş ev birini veriyor ve 9 tanesini tutuyor. Yanılmışım!",
      }, // NEW
      found: {
        de: "Hmm, die Häuser sagen 20 Rappen. Schau oben in die Rechnung: Aus der 10 im Zehnerhaus wurde 9. Es hat eine weitergegeben. Da habe ich mich vertan!",
        tr: "Hmm, evler 20 kuruş diyor. İşlemin üstüne bak: Onlar evindeki 10, 9 oldu. Birini komşusuna verdi. Yanılmışım!",
      }, // NEW
    },
    head: {
      start: { de: "Nur im Kopf! Die Häuser schlafen. Du rechnest in Gedanken und klickst nur auf die Ziffern.", tr: "Kafadan! Evler uyuyor. Aklından hesapla, sadece rakamlara tıkla." }, // NEW
      ask: { de: "Welche Ziffer kommt hier hin?", tr: "Buraya hangi rakam gelir?" }, // NEW
      wake: { de: "Hmm, wecken wir das Haus auf. Zählen wir zusammen!", tr: "Hmm, evi uyandıralım. Birlikte sayalım!" }, // NEW
      again: { de: "Klick auf die Ziffer. Dann schläft das Haus wieder.", tr: "Rakama tıkla. Sonra ev yine uyur." }, // NEW
      hint: { de: "Rechne im Kopf. Dann klick auf die Ziffer.", tr: "Aklından hesapla. Sonra rakama tıkla." }, // NEW
      help: {
        de: "Die Häuser schlafen. Oben in der Rechnung leuchtet die Stelle, um die es geht. Rechne in Gedanken und klick auf die Ziffer. Brauchst du die Häuser, klick noch einmal auf Nur im Kopf.",
        tr: "Evler uyuyor. Yukarıda işlemde sıradaki basamak parlıyor. Aklından hesapla ve rakama tıkla. Evlere ihtiyacın olursa Kafadan'a bir daha tıkla.",
      }, // NEW
      done: { de: "Fertig! Die Häuser wachen auf. Sie sagen dasselbe wie deine Rechnung.", tr: "Bitti! Evler uyanıyor. Senin işleminle aynı şeyi söylüyorlar." }, // NEW
    },
    // Read by screen readers and shown, never spoken: functions, so voice:cues skips them.
    label: {
      name: (p: number): Bi => pick(M_NAME, p),
      houseName: (p: number): Bi => pick(M_HOUSE, p),
      house: (p: number, n: number): Bi => ({
        de: `${pick(M_HOUSE, p).de}: ${mPieces(p, n).de}. Klick zum Zählen.`,
        tr: `${cap(pick(M_HOUSE, p).tr)}: ${mPieces(p, n).tr}. Saymak için tıkla.`,
      }), // NEW
      cart: (p: number, n: number): Bi => ({ de: `Wagen mit ${mPieces(p, n).de}`, tr: `Arabada ${mPieces(p, n).tr}` }), // NEW
      bag: (p: number, n: number): Bi => ({ de: `Tasche: ${mPieces(p, n).de} hergeben`, tr: `Kese: ${mPieces(p, n).tr} verilecek` }), // NEW
      pass: (p: number): Bi => ({ de: `Zum Weitergeben: ${pick(M_ONE, p)}`, tr: `Verilecek: ${pick(M_PIECE, p).tr}` }), // NEW
      pay: (p: number, n: number): Bi => ({ de: `${mPieces(p, n).de} zum Hergeben`, tr: `Verilecek ${mPieces(p, n).tr}` }), // NEW
      sum: (a: number, b: number, op: Op): Bi => ({
        de: `Rechnung: ${mWords(a).de} ${opDe(op)} ${mWords(b).de}`,
        tr: `İşlem: ${mWords(a).tr} ${opTr(op)} ${mWords(b).tr}`,
      }), // NEW
      card: (n: number): Bi => ({ de: `Karte von KI-tty: ${mWords(n).de}`, tr: `KI-tty'nin kartı: ${mWords(n).tr}` }), // NEW
      price: (n: number): Bi => ({ de: `Preis: ${mWords(n).de}`, tr: `Fiyat: ${mWords(n).tr}` }), // NEW
    },
  },
};
