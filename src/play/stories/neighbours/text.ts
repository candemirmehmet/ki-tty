// Story "neighbours": carrying and borrowing in written sums, told as a street of houses. Every
// line here is NEW: a draft without a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";
import type { Op } from "./logic.ts";

const cap = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);
const pick = <T>(xs: readonly T[], i: number): T => xs[Math.max(0, Math.min(xs.length - 1, i))] as T;

/** Lines spoken one after the other, as one bubble. */
export const join = (...lines: readonly Bi[]): Bi => ({
  de: lines.map((l) => l.de).join(" "),
  tr: lines.map((l) => l.tr).join(" "),
});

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
    de: "Vier Häuser stehen nebeneinander. Zusammen wohnt hier die Zahl 1234. Klick auf jedes Haus!",
    tr: "Dört ev yan yana duruyor. Hepsi birlikte 1234 sayısını oluşturuyor. Her eve tıkla!",
  }, // NEW
  visitHint: { de: "Klick auf jedes Haus.", tr: "Her eve tıkla." }, // NEW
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
    de: "Merk dir: In jedem Haus wohnen höchstens 9. Jedes Haus ist 10 mal so viel wert wie sein Nachbar rechts: 1, 10, 100, 1000. Das sind die Zehnerpotenzen.",
    tr: "Unutma: Her evde en çok 9 tane oturur. Her ev, sağdaki komşusunun 10 katı değerindedir: 1, 10, 100, 1000. Bunlar 10'un kuvvetleri.",
  }, // NEW
  next: { de: "Weiter", tr: "Devam" }, // NEW

  // Between the worked sums
  addDone: {
    de: "Siehst du? Die kleinen Einsen in der Rechnung sind die Bündel, die zum Nachbarn gezogen sind. Jetzt das Umgekehrte: Minus!",
    tr: "Gördün mü? İşlemdeki küçük birler, komşuya taşınan demetler. Şimdi tersini yapalım: Çıkarma!",
  }, // NEW
  sub1Done: {
    de: "Das Hunderterhaus hatte zu wenig. Der Nachbar hat einen Block gebracht, und der ging auf: 10 Platten! Jetzt rechne ich einmal ganz allein. Schau zu!",
    tr: "Yüzler evinde yeterince yoktu. Komşu bir blok getirdi, blok açıldı: 10 plaka! Şimdi bir kere tek başıma hesaplayacağım. İzle!",
  }, // NEW

  // KI-tty on purpose the other way round
  claim: {
    de: "1234 minus 567. Ich bin schnell: In jedem Haus nehme ich die kleinere Ziffer von der grösseren. 7 und 4 gibt 3, 6 und 3 gibt 3, 5 und 2 gibt 3. Also 1333!",
    tr: "1234 eksi 567. Ben hızlıyım: Her evde küçük rakamı büyükten çıkarıyorum. 7 ile 4, 3 eder. 6 ile 3, 3 eder. 5 ile 2, 3 eder. Yani 1333!",
  }, // NEW
  claimAsk: { de: "Stimmt das?", tr: "Doğru mu?" }, // NEW
  yes: { de: "Ja, stimmt", tr: "Evet, doğru" }, // NEW
  no: { de: "Nein, stimmt nicht", tr: "Hayır, doğru değil" }, // NEW
  gentleYes: {
    de: "Hmm, schauen wir ins Einerhaus. Zähl mit!",
    tr: "Hmm, birler evine bakalım. Benimle say!",
  }, // NEW
  gentleYesAfter: {
    de: "4 Würfel. Das Einerhaus muss aber 7 hergeben. Geht das einfach so?",
    tr: "4 küp. Ama birler evi 7 vermeli. Bu öylece olur mu?",
  }, // NEW
  caught: { de: "Du hast recht, da passt etwas nicht!", tr: "Haklısın, burada bir şey uymuyor!" }, // NEW
  whyA: {
    de: "Das Einerhaus hat nur 4 und muss 7 hergeben. Es muss zuerst den Nachbarn fragen.",
    tr: "Birler evinde sadece 4 var ama 7 vermesi lazım. Önce komşusuna sormalı.",
  }, // NEW
  whyB: {
    de: "Minus geht hier gar nicht. Die Zahl unten ist zu gross.",
    tr: "Burada çıkarma hiç olmaz. Alttaki sayı çok büyük.",
  }, // NEW
  whyC: {
    de: "Oben und unten darf man tauschen. 4 weg von 7 ist dasselbe wie 7 weg von 4.",
    tr: "Üsttekiyle alttakinin yeri değişebilir. 7'den 4 çıkarmak, 4'ten 7 çıkarmakla aynı.",
  }, // NEW
  gentleB: {
    de: "Hmm, 567 ist kleiner als 1234. Das geht schon! Nur das Einerhaus allein hat zu wenig. Schau, sein Nachbar hat 3 Stäbe.",
    tr: "Hmm, 567, 1234'ten küçük. Bu olur! Sadece birler evi tek başına yetmiyor. Bak, komşusunda 3 çubuk var.",
  }, // NEW
  gentleC: {
    de: "Hmm, beim Plus darf man tauschen, beim Minus nicht. Was oben steht, wohnt im Haus. Zähl mit: Im Einerhaus wohnen 4, nicht 7.",
    tr: "Hmm, toplamada yer değiştirebilirsin, çıkarmada değil. Üstteki sayı evde oturuyor. Say bakalım: Birler evinde 4 var, 7 değil.",
  }, // NEW
  right: {
    de: "Schnurr! Genau! Ich darf nicht einfach tauschen. Wenn ein Haus zu wenig hat, fragt es den Nachbarn. Machen wir es richtig, du und ich!",
    tr: "Mır mır! Bildin! Öylece yer değiştiremem. Bir evde yeterince yoksa komşusuna sorar. Hadi doğrusunu birlikte yapalım!",
  }, // NEW

  // The idea and what it is good for
  idea: {
    de: "Das ist die Idee: Ein Haus hat nie mehr als 9. Zehn werden gebündelt und ziehen zum Nachbarn links. Hat ein Haus zu wenig, bringt der Nachbar ein Bündel, und es geht auf in zehn.",
    tr: "Fikir şu: Bir evde asla 9'dan fazla olmaz. On tane demet olur ve soldaki komşuya taşınır. Bir evde az varsa, komşu bir demet getirir ve demet ona açılır.",
  }, // NEW
  useful: {
    de: "So rechnest du jede grosse Rechnung. Beim Geld ist es gleich: Zehn 1-Franken-Stücke tauschst du gegen eine 10-Franken-Note. Und ein Taschenrechner macht innen drin genau das: Stelle für Stelle zum Nachbarn weitergeben, nur blitzschnell.",
    tr: "Her büyük işlemi böyle yaparsın. Parada da aynı: On tane 1 liralığı bir 10 liralık banknotla değiştirirsin. Hesap makinesi de içinde tam bunu yapar: Basamak basamak komşuya aktarır, sadece şimşek gibi hızlı.",
  }, // NEW
  menu: {
    de: "Such dir eine Rechnung aus! Bei Minus und bei Plus geht es von leicht nach schwer. Oder übe mit neuen Zahlen.",
    tr: "Bir işlem seç! Eksi de artı da kolaydan zora doğru gidiyor. Ya da yeni sayılarla alıştırma yap.",
  }, // NEW
  menuTitle: { de: "Noch mehr Nachbarn", tr: "Daha çok komşu" }, // NEW
  easy: { de: "leicht", tr: "kolay" }, // NEW
  hard: { de: "schwer", tr: "zor" }, // NEW
  back: { de: "Zur Auswahl", tr: "Seçime dön" }, // NEW
  nextExample: { de: "Nächste Rechnung", tr: "Sonraki işlem" }, // NEW
  toPractice: { de: "Üben", tr: "Alıştırma yap" }, // NEW
  /** Said when an extra example opens, keyed "a op b". */
  extraIntro: {
    "1234−213": {
      de: "1234 minus 213. Schau gut: Hat jedes Haus genug zum Hergeben? Dann braucht es keinen Nachbarn.",
      tr: "1234 eksi 213. İyi bak: Her evde vermeye yetecek kadar var mı? O zaman komşuya gerek yok.",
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
      tr: "1234 eksi 534. Bu sefer yüzler evinde yeterince yok.",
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
      tr: "58 artı 67. İki kere 10 tanesini demet yapacağız.",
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
  extraDone: { de: "Toll gemacht! Noch eine?", tr: "Harika! Bir tane daha?" }, // NEW
  rightDone: {
    de: "Siehst du? 667, nicht 1333. Die Nachbarn haben geholfen.",
    tr: "Gördün mü? 667, 1333 değil. Komşular yardım etti.",
  }, // NEW
  ideaLabel: {
    de: "10 Würfel sind ein Zehnerstab, 10 Zehnerstäbe sind eine Hunderterplatte, 10 Hunderterplatten sind ein Tausenderblock.",
    tr: "10 küp bir onluk çubuk, 10 onluk çubuk bir yüzlük plaka, 10 yüzlük plaka bir binlik blok eder.",
  }, // NEW
  notThere: {
    de: "Hmm, das gehört woanders hin. Schau, welches Haus gelb leuchtet.",
    tr: "Hmm, bu başka bir yere gidiyor. Bak, hangi ev sarı parlıyor.",
  }, // NEW
  opPlus: { de: "Plus", tr: "Artı" }, // NEW
  opMinus: { de: "Minus", tr: "Eksi" }, // NEW
  pNew: { de: "Neue Zahlen!", tr: "Yeni sayılar!" }, // NEW
  pChoose: { de: "Plus oder Minus? Du wählst.", tr: "Artı mı, eksi mi? Sen seç." }, // NEW

  // The steps, for every sum
  start: (a: number, b: number, op: Op): Bi =>
    op === "+"
      ? {
          de: `Rechnen wir ${a} plus ${b}. ${a} wohnt in den Häusern, ${b} wartet oben im Wagen. Wir fangen rechts an, beim Einerhaus.`,
          tr: `${a} artı ${b} yapalım. ${a} evlerde oturuyor, ${b} yukarıda arabada bekliyor. Sağdan, birler evinden başlıyoruz.`,
        }
      : {
          de: `Rechnen wir ${a} minus ${b}. ${a} wohnt in den Häusern. Oben steht, was jedes Haus hergeben muss. Wir fangen rechts an, beim Einerhaus.`,
          tr: `${a} eksi ${b} yapalım. ${a} evlerde oturuyor. Yukarıda her evin ne vermesi gerektiği yazıyor. Sağdan, birler evinden başlıyoruz.`,
        }, // NEW
  bring: (p: number, n: number): Bi => ({
    de: `Fahr die ${n} ${U(p).de} ins ${H(p).de}.`,
    tr: `${n} ${U(p).tr} ${H(p).tr}ne taşı.`,
  }), // NEW
  over: (p: number, n: number): Bi => ({
    de: `Jetzt wohnen ${n} ${U(p).de} im ${H(p).de}. Das sind zu viele: Höchstens 9 passen hinein. Bündle 10 zusammen!`,
    tr: `Şimdi ${H(p).tr}nde ${n} ${U(p).tr} var. Bu çok fazla: En çok 9 sığar. 10 tanesini bir demet yap!`,
  }), // NEW
  carryGo: (p: number): Bi => ({
    de: `${pick(BUNDLED, p).de} Bring das Bündel zum Nachbarn links, ins ${H(p + 1).de}.`,
    tr: `${pick(BUNDLED, p).tr} Demeti soldaki komşuya, ${H(p + 1).tr}ne götür.`,
  }), // NEW
  carried: {
    de: "Der Nachbar hat das Bündel. Seine kleine 1 steht jetzt in der Rechnung.",
    tr: "Komşu demeti aldı. Onun küçük 1'i şimdi işlemde yazıyor.",
  }, // NEW
  digitAsk: (p: number, n: number): Bi =>
    n === 0
      ? { de: `Das ${H(p).de} ist leer. Welche Ziffer schreibst du?`, tr: `${cap(H(p).tr)} boş. Hangi rakamı yazarsın?` }
      : { de: `Im ${H(p).de} wohnen ${n}. Welche Ziffer schreibst du?`, tr: `${cap(H(p).tr)}nde ${n} tane var. Hangi rakamı yazarsın?` }, // NEW
  digitRight: (d: number): Bi => ({ de: `Ja, ${d}!`, tr: `Evet, ${d}!` }), // NEW
  digitGentle: (p: number): Bi => ({
    de: `Hmm, zählen wir zusammen, was im ${H(p).de} wohnt.`,
    tr: `Hmm, ${H(p).tr}nde ne var, birlikte sayalım.`,
  }), // NEW
  counted: (n: number): Bi => (n === 0 ? { de: "Es ist leer: 0.", tr: "Boş: 0." } : { de: `Es sind ${n}.`, tr: `${n} tane.` }), // NEW
  need: (p: number, have: number, give: number): Bi => ({
    de: `Das ${H(p).de} hat ${have} und muss ${give} hergeben. Das reicht nicht! Es fragt den Nachbarn links.`,
    tr: `${cap(H(p).tr)}nde ${have} var ama ${give} vermesi lazım. Yetmiyor! Soldaki komşusuna soruyor.`,
  }), // NEW
  empty: (p: number, from: number): Bi => ({
    de: `Oh, das ${H(p + 1).de} ist leer!${from > p + 2 ? ` Das ${H(p + 2).de} auch!` : ""} Es muss zuerst seinen eigenen Nachbarn fragen: das ${H(from).de}.`,
    tr: `Aa, ${H(p + 1).tr} boş!${from > p + 2 ? ` ${cap(H(p + 2).tr)} da boş!` : ""} Önce o da kendi komşusuna sormalı: ${H(from).tr}.`,
  }), // NEW
  borrowGo: (from: number): Bi => ({
    de: `Bring ${pick(ONE, from).de} aus dem ${H(from).de} ins ${H(from - 1).de}.`,
    tr: `${cap(H(from).tr)}nden ${H(from - 1).tr}ne ${pick(ONE, from).tr} getir.`,
  }), // NEW
  openGo: (at: number): Bi => ({ de: `Mach das Bündel im ${H(at).de} auf!`, tr: `${cap(H(at).tr)}ndeki demeti aç!` }), // NEW
  opened: (at: number): Bi => pick(OPENED, at),
  payGo: (p: number, give: number, have: number): Bi => ({
    de: `Das ${H(p).de} hat ${have}. Das reicht. Gib ${give} ${U(p).de} in die Tasche oben.`,
    tr: `${cap(H(p).tr)}nde ${have} var. Yeter. ${give} ${U(p).tr} yukarıdaki keseye koy.`,
  }), // NEW
  leadZero: (p: number): Bi => ({
    de: `Das ${H(p).de} ist leer. Eine 0 ganz vorne schreiben wir nicht.`,
    tr: `${cap(H(p).tr)} boş. En başa 0 yazmayız.`,
  }), // NEW
  done: (a: number, b: number, op: Op, r: number): Bi => ({
    de: `Fertig! ${a} ${opDe(op)} ${b} gibt ${r}. Die Häuser und die Rechnung sagen dasselbe.`,
    tr: `Bitti! ${a} ${opTr(op)} ${b}, ${r} eder. Evler ve yazılı işlem aynı şeyi söylüyor.`,
  }), // NEW

  // What to do now, under the street
  hint: {
    bring: { de: "Zieh den Wagen ins Haus. Oder klick ihn an.", tr: "Arabayı eve sürükle. Ya da üstüne tıkla." }, // NEW
    bundle: { de: "Klick auf «10 bündeln».", tr: "«10'u demet yap» düğmesine tıkla." }, // NEW
    carry: { de: "Zieh das Bündel zum Nachbarn links. Oder klick es an.", tr: "Demeti soldaki komşuya sürükle. Ya da üstüne tıkla." }, // NEW
    borrow: { de: "Zieh das Bündel vom Nachbarn ins Haus. Oder klick es an.", tr: "Demeti komşudan eve sürükle. Ya da üstüne tıkla." }, // NEW
    open: { de: "Klick auf «aufmachen».", tr: "«Aç» düğmesine tıkla." }, // NEW
    pay: { de: "Zieh die Teile in die Tasche oben. Oder klick sie an.", tr: "Parçaları yukarıdaki keseye sürükle. Ya da üstlerine tıkla." }, // NEW
    digit: { de: "Klick auf die richtige Ziffer.", tr: "Doğru rakama tıkla." }, // NEW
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
};
