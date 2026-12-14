// Story bag-trick: Papa's think-of-a-number trick, explained with a closed bag. Every line is a NEW draft
// without native review (ADR-0015). Lines marked "added" were not in the reviewed script: the engineer split
// or reused scripted words where a screen needed its own hint or card.
import { count } from "../../kit/numbers.ts";
import { KIT } from "../../kit/index.ts";
import type { Bi, Who } from "../../kit/index.ts";

const NUT = { de: ["Nuss", "Nüsse"], tr: "ceviz" } as const;

/** German name of a family member: Papa, Mama, Opa, Oma. */
export const whoDe = (who: Who): string => KIT[who].de;
/** Turkish name at the start of a sentence: Baba, Anne, Dede, Babaanne. */
export const trCap = (who: Who): string => KIT[who].tr;
const TR_GEN: Readonly<Record<Who, string>> = { papa: "Babanın", mama: "Annenin", dede: "Dedenin", babaanne: "Babaannenin" };
/** Turkish genitive at the start of a sentence: Babanın, Annenin, Dedenin, Babaannenin. */
export const trGenCap = (who: Who): string => TR_GEN[who];
/** Turkish genitive inside a sentence: babanın, annenin, dedenin, babaannenin. */
export const trGen = (who: Who): string => TR_GEN[who].toLocaleLowerCase("tr");

export const T = {
  title: { de: "Papas Zaubertrick mit dem Geheimsack", tr: "Babanın sihirli torbası" }, // NEW
  intro: {
    de: "Miau! Beim Frühstück zaubert Papa. Er sagt: Denk dir eine Zahl. Verdopple sie, leg 10 dazu, halbiere, nimm deine Zahl weg. Du hast 5! Und es stimmt. Wie macht er das?",
    tr: "Miyav! Kahvaltıda baba sihir yapıyor. Diyor ki: Bir sayı tut. Onu iki katına çıkar, 10 ekle, yarıya böl, kendi sayını çıkar. Sende 5 var! Ve doğru çıkıyor. Bunu nasıl yapıyor?",
  }, // NEW
  helpIntro: {
    de: "Papa hat einen Zaubertrick mit vier Karten. Klick auf Los geht's, dann spielst du ihn mit Baumnüssen.",
    tr: "Babanın dört kartlı bir sihir numarası var. Hadi başlayalım'a tıkla, sonra onu cevizlerle oynarsın.",
  }, // NEW

  // The open play
  openScene: {
    de: "Spielen wir Papas Trick mit Baumnüssen, ganz offen. Links liegen Haufen mit 3 bis 9 Nüssen. Such dir einen aus und zieh ihn auf dein Tablett. Das ist deine Zahl.",
    tr: "Babanın numarasını cevizlerle, açık açık oynayalım. Solda 3 ile 9 arası cevizden yığınlar var. Birini seç ve tepsine sürükle. Bu senin sayın.",
  }, // NEW
  hintPick: { de: "Zieh einen Haufen auf dein Tablett.", tr: "Bir yığını tepsine sürükle." }, // NEW
  helpPick: {
    de: "Links liegen sieben offene Haufen Nüsse. Such dir einen aus, egal welchen. Zieh ihn auf dein Tablett, oder klick ihn an.",
    tr: "Solda yedi açık ceviz yığını var. Hangisini istersen seç. Onu tepsine sürükle ya da üstüne tıkla.",
  }, // NEW
  picked: (n: number): Bi => ({
    de: `Deine Zahl ist ${n}. Erste Karte: Verdopple! Zieh deinen Haufen auf den Zwillingsplatz.`,
    tr: `Senin sayın ${n}. İlk kart: İki katına çıkar! Yığınını ikiz yerine sürükle.`,
  }), // NEW
  hintDouble: { de: "Zieh deinen Haufen auf den Zwillingsplatz.", tr: "Yığınını ikiz yerine sürükle." }, // NEW
  helpDouble: {
    de: "Die Karte sagt: Verdopple. Das heisst: noch einmal gleich viele dazu. Zieh deinen Haufen auf den Zwillingsplatz gleich daneben.",
    tr: "Kart diyor ki: İki katına çıkar. Yani aynı sayıda cevizden bir yığın daha. Yığınını hemen yanındaki ikiz yerine sürükle.",
  }, // NEW
  wrongDouble: {
    de: "Verdoppeln heisst: noch einmal genau gleich viel. Das kommt auf den Zwillingsplatz gleich daneben.",
    tr: "İki katına çıkarmak, tam aynısından bir tane daha demek. O, hemen yandaki ikiz yerine gelir.",
  }, // NEW
  doubled: (n: number): Bi => ({
    de: `Zweimal ${n}, das sind ${2 * n} Nüsse. Nächste Karte: Leg 10 dazu! Zieh die Nüsse aus Papas Schale in die zwei Reihen.`, // num-ok: 2n is 6 to 18
    tr: `İki kere ${n}, ${2 * n} ceviz eder. Sıradaki kart: 10 ekle! Babanın kâsesindeki cevizleri iki sıraya sürükle.`,
  }), // NEW
  hintAdd: { de: "Zieh alles aus der Schale in die Reihen.", tr: "Kâsedeki her şeyi sıralara sürükle." }, // NEW
  helpAdd: {
    de: "Zieh die Nüsse aus der Schale eine nach der anderen in die Reihen, bis die Schale leer ist. Du kannst sie auch anklicken.",
    tr: "Kâsedeki cevizleri kâse boşalana kadar tek tek sıralara sürükle. İstersen üstlerine tıkla.",
  }, // NEW
  helpAddFives: {
    de: "In der Schale liegen Fünferpäckli, in jedem sind 5 Nüsse. Zieh alles aus der Schale in die Reihen, bis die Schale leer ist. Jede Reihe bekommt gleich viel.",
    tr: "Kâsede beşli paketler var, her birinde 5 ceviz. Kâse boşalana kadar her şeyi sıralara sürükle. Her sıra aynı miktarı alır.",
  }, // NEW
  added: (t: number): Bi => ({
    de: `Jetzt liegen ${t} Nüsse auf dem Tablett. Nächste Karte: Halbiere! Zieh auf jeden Teller einen Haufen und eine Reihe.`, // num-ok: t is 16 to 28
    tr: `Şimdi tepside ${t} ceviz var. Sıradaki kart: Yarıya böl! Her tabağa bir yığın ve bir sıra sürükle.`,
  }), // NEW
  hintHalve: { de: "Zieh auf jeden Teller einen Haufen und eine Reihe.", tr: "Her tabağa bir yığın ve bir sıra sürükle." }, // NEW
  helpHalve: {
    de: "Halbieren heisst: zwei gleiche Teile. Dein Teller bleibt hier, der andere ist für Papa. Zieh auf jeden Teller einen Haufen und eine Reihe.",
    tr: "Yarıya bölmek iki eşit parça demek. Senin tabağın burada kalır, öbürü babanın. Her tabağa bir yığın ve bir sıra sürükle.",
  }, // NEW
  halfWrong: {
    de: "Dieser Teller hat schon einen davon. Der andere Teller bekommt das hier.",
    tr: "Bu tabakta bundan zaten bir tane var. Bunu öbür tabak alır.",
  }, // NEW
  halved: (h: number): Bi => ({
    de: `Auf deinem Teller liegen ${h} Nüsse. Papa nimmt seinen Teller. Letzte Karte: Nimm deine Zahl weg! Zieh deinen Haufen in den Korb.`, // num-ok: h is 8 to 14
    tr: `Senin tabağında ${h} ceviz var. Baba kendi tabağını alıyor. Son kart: Kendi sayını çıkar! Yığınını sepete sürükle.`,
  }), // NEW
  hintAway: { de: "Zieh deinen Haufen in den Korb.", tr: "Yığınını sepete sürükle." }, // NEW
  helpAway: {
    de: "Deine Zahl ist dein Haufen vom Anfang. Er liegt auf deinem Teller. Zieh ihn in den Korb.",
    tr: "Senin sayın baştaki yığının. O senin tabağında duruyor. Onu sepete sürükle.",
  }, // NEW
  awayWrong: {
    de: "Diese Reihe kam aus Papas Schale. Deine Zahl ist der Haufen daneben.",
    tr: "Bu sıra babanın kâsesinden geldi. Senin sayın yanındaki yığın.",
  }, // NEW
  endCount: { de: "Was bleibt auf dem Teller? Zählen wir.", tr: "Tabakta ne kaldı? Hadi sayalım." }, // NEW
  openFive: { de: "5! Genau wie Papa gesagt hat.", tr: "5! Tam babanın dediği gibi." }, // NEW

  // KI-tty's one claim, and the bag that tests it
  claim: {
    de: "Papa hat sicher geschaut! Mit einer anderen Zahl kommt etwas anderes heraus.",
    tr: "Baba kesin baktı! Başka bir sayıyla başka bir sonuç çıkar.",
  }, // NEW, neg-ok: KI-tty's claim she judges
  bagGo: {
    de: "Probieren wir es mit einer neuen Geheimzahl, die nur du kennst. Hier ist ein Stoffsack. Zieh heimlich so viele Nüsse aus Papas Schale hinein, wie du willst, nur eine andere Zahl als vorhin. Dann klick auf Zubinden.",
    tr: "Sadece senin bildiğin yeni bir gizli sayıyla deneyelim. İşte bir bez torba. Babanın kâsesinden içine gizlice istediğin kadar ceviz sürükle, yalnız az önceki sayından farklı olsun. Sonra Bağla'ya tıkla.",
  }, // NEW
  hintFill: { de: "Zieh Nüsse aus der Schale in den Sack. Dann klick auf Zubinden.", tr: "Kâseden torbaya ceviz sürükle. Sonra Bağla'ya tıkla." }, // NEW
  /** Added: hintFill in two short parts, so the hint fits one row next to Zubinden. */
  hintFillStart: { de: "Zieh Nüsse aus der Schale in den Sack.", tr: "Kâseden torbaya ceviz sürükle." }, // NEW (added)
  hintFillMore: { de: "Zieh mehr Nüsse hinein, oder klick auf Zubinden.", tr: "Daha çok ceviz sürükle ya da Bağla'ya tıkla." }, // NEW (added)
  helpFill: {
    de: "Links steht ein offener Stoffsack, rechts in Papas Schale liegen Nüsse. Zieh so viele in den Sack, wie du magst, mindestens eine, und eine andere Zahl als vorhin. Dann klick auf Zubinden. Die Zahl im Sack kennst nur du.",
    tr: "Solda açık bir bez torba, sağda babanın kâsesinde cevizler var. İstediğin kadarını torbaya sürükle, en az bir tane, az önceki sayından farklı olsun. Sonra Bağla'ya tıkla. Torbadaki sayıyı sadece sen bilirsin.",
  }, // NEW
  tieBtn: { de: "Zubinden", tr: "Bağla" }, // NEW
  sameNum: { de: "Nimm eine andere Zahl als vorhin: Leg noch eine Nuss dazu.", tr: "Az öncekinden farklı bir sayı al: Bir ceviz daha ekle." }, // NEW
  tied: {
    de: "Der Sack ist zu. Die Zahl darin kennst nur du. Erste Karte: Verdopple! Zieh den Sack auf den Zwillingsplatz.",
    tr: "Torba bağlandı. İçindeki sayıyı sadece sen biliyorsun. İlk kart: İki katına çıkar! Torbayı ikiz yerine sürükle.",
  }, // NEW
  hintBagDouble: { de: "Zieh den Sack auf den Zwillingsplatz.", tr: "Torbayı ikiz yerine sürükle." }, // NEW
  helpBagDouble: {
    de: "Verdoppeln heisst: noch einmal genau gleich viel. Zieh den Sack auf den Zwillingsplatz. Dort kommt ein zweiter Sack, genau gleich voll.",
    tr: "İki katına çıkarmak, tam aynısından bir tane daha demek. Torbayı ikiz yerine sürükle. Orada tıpatıp aynı dolulukta ikinci bir torba belirir.",
  }, // NEW
  bagDoubled: {
    de: "Zwei gleiche Säcke! Nächste Karte: Leg 10 dazu. Zieh die zwei Fünferpäckli aus Papas Schale in die zwei Reihen.",
    tr: "İki aynı torba! Sıradaki kart: 10 ekle. Babanın kâsesindeki iki beşli paketi iki sıraya sürükle.",
  }, // NEW
  bagAdded: {
    de: "Zwei Säcke und 10 Nüsse. Nächste Karte: Halbiere! Zieh auf jeden Teller einen Sack und eine Reihe.",
    tr: "İki torba ve 10 ceviz. Sıradaki kart: Yarıya böl! Her tabağa bir torba ve bir sıra sürükle.",
  }, // NEW
  hintBagHalve: { de: "Zieh auf jeden Teller einen Sack und eine Reihe.", tr: "Her tabağa bir torba ve bir sıra sürükle." }, // NEW
  helpBagHalve: {
    de: "Halbieren heisst: zwei gleiche Teile. Sack zu Sack, Nüsse zu Nüssen. Zieh auf jeden Teller einen Sack und eine Reihe.",
    tr: "Yarıya bölmek iki eşit parça demek. Torba torbaya, ceviz cevize. Her tabağa bir torba ve bir sıra sürükle.",
  }, // NEW
  bagHalved: {
    de: "Auf deinem Teller liegen ein Sack und eine Reihe Nüsse. Papa nimmt seinen Teller. Letzte Karte: Nimm deine Zahl weg! Zieh deinen Sack in den Korb.",
    tr: "Senin tabağında bir torba ve bir sıra ceviz var. Baba kendi tabağını alıyor. Son kart: Kendi sayını çıkar! Torbanı sepete sürükle.",
  }, // NEW
  hintBagAway: { de: "Zieh den Sack in den Korb.", tr: "Torbayı sepete sürükle." }, // NEW
  helpBagAway: {
    de: "Deine Zahl steckt im Sack, und der Sack liegt auf deinem Teller. Zieh ihn zugebunden in den Korb.",
    tr: "Senin sayın torbanın içinde, torba da senin tabağında. Onu bağlı hâliyle sepete sürükle.",
  }, // NEW
  /** The row and the bag told apart by card: the bag's nuts came from the Schale too. */
  bagAwayWrong: (add: number): Bi => ({
    de: `Diese Reihe kam mit der Karte Leg ${add} dazu. Die Zahl steckt im Sack.`,
    tr: `Bu sıra ${add} ekle kartıyla geldi. Sayı torbanın içinde.`,
  }), // NEW
  bagEnd: {
    de: "Der Sack ist weg, und er war die ganze Zeit zu. Was bleibt auf deinem Teller? Zählen wir.",
    tr: "Torba gitti, üstelik baştan sona bağlıydı. Tabağında ne kaldı? Hadi sayalım.",
  }, // NEW

  // The decision
  decideQ: {
    de: "Mit offenen Nüssen kam vorhin 5. Jetzt mit deinem Geheimsack. Ist das Ende gleich oder anders? Klick auf deine Antwort.",
    tr: "Az önce açık cevizlerle 5 çıktı. Şimdi gizli torbanla oynadın. Sonuç aynı mı, farklı mı? Cevabına tıkla.",
  }, // NEW
  hintDecide: { de: "Gleich oder anders? Klick auf deine Antwort.", tr: "Aynı mı, farklı mı? Cevabına tıkla." }, // NEW
  helpDecide: {
    de: "Oben steht dein erstes Spiel, es endet mit 5. Auf deinem Teller liegt das Ende vom Sack-Spiel. Vergleich die zwei und klick auf gleich oder anders. Mit Noch ein Sack spielst du nochmal mit einer neuen Geheimzahl.",
    tr: "Yukarıda ilk oyunun duruyor, 5 ile bitiyor. Tabağında torba oyununun sonucu var. İkisini karşılaştır ve aynı ya da farklı düğmesine tıkla. Bir torba daha ile yeni bir gizli sayıyla tekrar oynarsın.",
  }, // NEW
  anotherBtn: { de: "Noch ein Sack", tr: "Bir torba daha" }, // NEW
  decideDiff: {
    de: "Schauen wir genau hin. Dein erstes Spiel endet mit 5. Zählen wir deinen Teller.",
    tr: "Dikkatlice bakalım. İlk oyunun 5 ile bitiyor. Şimdi tabağını sayalım.",
  }, // NEW
  decideSame: {
    de: "Gleich! Ich habe mich geirrt: Mit deiner Geheimzahl kommt wieder 5. Und der Sack war die ganze Zeit zu.",
    tr: "Aynı! Yanılmışım: Gizli sayınla da yine 5 çıktı. Üstelik torba baştan sona bağlıydı.",
  }, // NEW

  // WHY
  whyA: {
    de: "Die Säcke gehen am Ende weg. Es zählen nur Papas 10 Nüsse, und davon bleibt die Hälfte.",
    tr: "Torbalar sonunda gidiyor. Sadece babanın 10 cevizi sayılır ve onların yarısı kalır.",
  }, // NEW
  whyB: { de: "Im Sack waren zufällig auch 5 Nüsse.", tr: "Torbada da tesadüfen 5 ceviz vardı." }, // NEW, neg-ok: a wrong reason she must judge
  whyC: { de: "Halbieren gibt immer 5.", tr: "Yarıya bölünce hep 5 çıkar." }, // NEW, neg-ok: a wrong reason she must judge
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: {
    de: "Schau auf deinen Teller und auf die Karten oben. Lies die Gründe und klick auf den, der für dich stimmt.",
    tr: "Tabağına ve yukarıdaki kartlara bak. Sebepleri oku ve sana göre doğru olana tıkla.",
  }, // NEW
  whyGentleB: (n: number): Bi => ({
    de: `Hmm, vorhin lagen ${count(n, NUT).de} offen da, und es kam auch 5. Zählen wir, was auf deinem Teller bleibt.`,
    tr: `Hmm, az önce ${n} ceviz açıkta duruyordu ve yine 5 çıktı. Tabağında kalanları sayalım.`,
  }), // NEW
  whyGentleC: (h: number): Bi => ({
    de: `Hmm, schau auf dein erstes Spiel: Nach dem Halbieren lagen ${h} Nüsse auf deinem Teller. Zählen wir Papas 10 Nüsse auf beiden Tellern.`, // num-ok: h is 8 to 14
    tr: `Hmm, ilk oyununa bak: Yarıya böldükten sonra tabağında ${h} ceviz vardı. Babanın 10 cevizini iki tabakta birlikte sayalım.`,
  }), // NEW
  whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  right: {
    de: "Schnurr! Du hast recht. Die Säcke gehen weg, ganz egal, was drin ist. Von Papas 10 Nüssen bleibt die Hälfte, also 5.",
    tr: "Mır mır! Haklısın. İçinde ne olursa olsun torbalar gidiyor. Babanın 10 cevizinin yarısı kalıyor, yani 5.",
  }, // NEW

  // The idea and what it is good for
  idea: {
    de: "Du kannst mit einem zugebundenen Sack rechnen. Er bleibt die ganze Zeit zu. Am Ende geht er weg, darum bleibt 5 für jede Zahl im Sack.",
    tr: "Bağlı bir torbayla hesap yapabilirsin. Torba baştan sona kapalı kalır. Sonunda gider, bu yüzden torbada hangi sayı olursa olsun 5 kalır.",
  }, // NEW
  useful: {
    de: "Jetzt kannst du den Trick für Opa und Oma zaubern. Und du kannst erklären, warum er klappt: Die Säcke gehen weg, und die Hälfte von 10 bleibt.",
    tr: "Artık bu numarayı dedene ve babaannene yapabilirsin. Neden işe yaradığını da anlatabilirsin: Torbalar gider, 10'un yarısı kalır.",
  }, // NEW
  hintIdea: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
  helpIdea: {
    de: "Du kennst jetzt das Geheimnis vom Sack. Klick auf Noch ein Beispiel, dann erfindest du einen eigenen Trick für Mama. Oder klick auf Jetzt üben.",
    tr: "Artık torbanın sırrını biliyorsun. Bir örnek daha'ya tıkla, anne için kendi numaranı icat et. Ya da Şimdi dene'ye tıkla.",
  }, // NEW
  exMore: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  toIdea: { de: "Zurück zum Trick", tr: "Numaraya geri dön" }, // NEW
  exPrev: { de: "Beispiel davor", tr: "Önceki örnek" }, // NEW
  exBack: { de: "Beispiele", tr: "Örnekler" }, // NEW

  // Example A: her own trick for Mama
  exAScene: {
    de: "Jetzt erfindest du einen eigenen Trick für Mama! Papas Karten bleiben, nur die zweite Karte wählst du. Wie viele Nüsse legst du dazu? Klick auf eine Karte.",
    tr: "Şimdi anne için kendi numaranı icat ediyorsun! Babanın kartları kalıyor, sadece ikinci kartı sen seçiyorsun. Kaç ceviz ekleyeceksin? Bir karta tıkla.",
  }, // NEW
  hintChoose: { de: "Klick auf eine der drei Karten.", tr: "Üç karttan birine tıkla." }, // NEW
  helpChoose: {
    de: "Unten liegen drei Karten: Leg 8 dazu, leg 12 dazu, leg 14 dazu. Such dir eine aus und klick darauf. Das wird die zweite Karte von deinem Trick.",
    tr: "Aşağıda üç kart var: 8 ekle, 12 ekle, 14 ekle. Birini seç ve üstüne tıkla. O, numaranın ikinci kartı olacak.",
  }, // NEW
  predict: (add: number, who: Who): Bi => ({
    de: `Dein Trick: Verdopple, leg ${add} dazu, halbiere, nimm die Zahl weg. Was bleibt am Ende? Klick auf deinen Tipp, bevor ${whoDe(who)} den Sack bringt.`,
    tr: `Senin numaran: İki katına çıkar, ${add} ekle, yarıya böl, sayıyı çıkar. Sonunda ne kalır? ${trCap(who)} torbayı getirmeden önce tahminine tıkla.`,
  }), // NEW
  hintPredict: { de: "Klick auf die Zahl, die am Ende bleibt.", tr: "Sonunda kalacak sayıya tıkla." }, // NEW
  helpPredict: {
    de: "Schau auf die Karten oben. Was geht am Ende weg, was bleibt? Klick auf die Zahl, die am Ende auf dem Teller liegt. Danach spielst du es.",
    tr: "Yukarıdaki kartlara bak. Sonunda ne gidiyor, ne kalıyor? Sonunda tabakta kalacak sayıya tıkla. Sonra oynarsın.",
  }, // NEW
  tipSet: (t: number, who: Who): Bi => ({
    de: `Dein Tipp: ${t}. ${whoDe(who)} denkt sich eine Zahl und bindet den Sack zu. Jetzt spiel die Karten. Verdopple zuerst: Zieh den Sack auf den Zwillingsplatz.`,
    tr: `Tahminin: ${t}. ${trCap(who)} bir sayı tutuyor ve torbayı bağlıyor. Şimdi kartları oyna. Önce iki katına çıkar: Torbayı ikiz yerine sürükle.`,
  }), // NEW
  /** tipSet without its last sentence, for the tripling trick (cardTriple follows). Added: split from tipSet. */
  tipSetPlay: (t: number, who: Who): Bi => ({
    de: `Dein Tipp: ${t}. ${whoDe(who)} denkt sich eine Zahl und bindet den Sack zu. Jetzt spiel die Karten.`,
    tr: `Tahminin: ${t}. ${trCap(who)} bir sayı tutuyor ve torbayı bağlıyor. Şimdi kartları oyna.`,
  }), // NEW (added)
  cardAdd: (add: number): Bi => ({ de: `Leg ${add} dazu: Zieh alles aus der Schale in die Reihen.`, tr: `${add} ekle: Kâsedeki her şeyi sıralara sürükle.` }), // NEW
  cardHalve: {
    de: "Halbiere: Zieh auf jeden Teller einen Sack und eine Reihe. Der zweite Teller ist für KI-tty.",
    tr: "Yarıya böl: Her tabağa bir torba ve bir sıra sürükle. İkinci tabak KI-tty'nin.",
  }, // NEW
  cardAway: { de: "Nimm die Zahl weg: Zieh den Sack in den Korb.", tr: "Sayıyı çıkar: Torbayı sepete sürükle." }, // NEW
  tipRight: (t: number): Bi => ({
    de: `${t}! Genau dein Tipp. Du wusstest das Ende, bevor das Spiel begann.`,
    tr: `${t}! Tam tahminin gibi. Sonucu oyun başlamadan önce biliyordun.`,
  }), // NEW
  tipAll: (t: number, add: number): Bi => ({
    de: `Am Ende sind es ${t}. Dein Tipp war ${add}, alle Nüsse von der Karte. Beim Halbieren geht eine Reihe auf den anderen Teller, darum bleibt die Hälfte.`,
    tr: `Sonunda ${t} kaldı. Tahminin ${add} idi, karttaki bütün cevizler. Yarıya bölünce bir sıra öbür tabağa gidiyor, bu yüzden yarısı kalıyor.`,
  }), // NEW
  tipFive: (t: number, add: number): Bi => ({
    de: `Am Ende sind es ${t}. Dein Tipp war 5, wie bei Papas Trick. Hier legst du ${add} dazu, und davon bleibt die Hälfte.`,
    tr: `Sonunda ${t} kaldı. Tahminin 5 idi, babanın numarasındaki gibi. Burada ${add} ekliyorsun ve bunun yarısı kalıyor.`,
  }), // NEW
  tipOther: (t: number, tip: number): Bi => ({
    de: `Am Ende sind es ${t}, dein Tipp war ${tip}. Zählen wir die Reihe auf dem Teller.`,
    tr: `Sonunda ${t} kaldı, tahminin ${tip} idi. Tabaktaki sırayı sayalım.`,
  }), // NEW
  reveal: (who: Who, s: number, add: number): Bi => ({
    de: `${whoDe(who)} macht den Sack auf: ${s}. Offen wäre das ${2 * s}, dann ${2 * s + add}, dann ${s + add / 2}, dann ${add / 2}. Mit dem Sack geht es viel schneller.`,
    tr: `${trCap(who)} torbayı açıyor: ${s}. Açık oynasak ${2 * s}, sonra ${2 * s + add}, sonra ${s + add / 2}, sonra ${add / 2} olurdu. Torbayla çok daha hızlı.`,
  }), // NEW

  // Example B: Opa's purse
  exBScene: {
    de: "Opa hat Geld in seinem Portemonnaie. Wie viel, weiss nur er. Dein Trick für Opa: Verdopple, leg 6 Franken dazu, halbiere, nimm das Portemonnaie weg. Was bleibt am Ende? Klick auf deinen Tipp.",
    tr: "Dedenin cüzdanında para var. Ne kadar olduğunu sadece o biliyor. Dede için numaran: İki katına çıkar, 6 lira ekle, yarıya böl, cüzdanı çıkar. Sonunda ne kalır? Tahminine tıkla.",
  }, // NEW
  exBRight: {
    de: "3 Franken! Opa macht das Portemonnaie auf: 35 Franken. Offen wären das 70, dann 76, dann 38, dann 3 Franken. Mit dem Trick wusstest du es sofort.",
    tr: "3 lira! Dede cüzdanı açıyor: 35 lira. Açık hesaplasak 70, sonra 76, sonra 38, sonra 3 lira olurdu. Numarayla hemen bildin.",
  }, // NEW
  /** Added: the help of example B, naming what is on that screen. */
  helpPurse: {
    de: "Oben stehen die Karten von deinem Trick für Opa. Im Portemonnaie ist Opas Geld, wie viel weiss nur er. Was bleibt am Ende? Klick unten auf deinen Tipp.",
    tr: "Yukarıda dede için numaranın kartları var. Cüzdanda dedenin parası var, ne kadar olduğunu sadece o biliyor. Sonunda ne kalır? Aşağıda tahminine tıkla.",
  }, // NEW (added)
  exBTip: {
    de: "Schau auf die Karten: Das Portemonnaie geht am Ende zu Opa zurück. Von den 6 Franken bleibt die Hälfte. Klick nochmal auf deinen Tipp.",
    tr: "Kartlara bak: Cüzdan sonunda dedeye geri dönüyor. 6 liranın yarısı kalıyor. Tahminine bir daha tıkla.",
  }, // NEW

  // Example C: Oma thinks 100
  exCScene: {
    de: "Oma sagt: Ich denke mir 100. Sie spielt Papas Trick: Verdopple, leg 10 dazu, halbiere, nimm deine Zahl weg. Was bleibt am Ende? Alle Nüsse bleiben im Korb. Klick auf deinen Tipp.",
    tr: "Babaanne diyor ki: 100 tutuyorum. Babanın numarasını oynuyor: İki katına çıkar, 10 ekle, yarıya böl, kendi sayını çıkar. Sonunda ne kalır? Bütün cevizler sepette kalıyor. Tahminine tıkla.",
  }, // NEW
  helpExC: {
    de: "Oma denkt sich 100 und spielt Papas Trick. Schau auf die Säcke unter den Karten. Klick auf die Zahl, die am Ende bleibt.",
    tr: "Babaanne 100 tutuyor ve babanın numarasını oynuyor. Kartların altındaki torbalara bak. Sonunda kalacak sayıya tıkla.",
  }, // NEW
  exCRight: {
    de: "5! Und alle Nüsse liegen noch im Korb. Offen wären es 200, dann 210, dann 105, dann 5. Mit dem Sack wusstest du es sofort.",
    tr: "5! Bütün cevizler de hâlâ sepette. Açık oynasak 200, sonra 210, sonra 105, sonra 5 olurdu. Torbayla hemen bildin.",
  }, // NEW
  exC100: { de: "100 ist Omas Zahl. Schau auf die letzte Karte: Was passiert mit Omas Zahl?", tr: "100 babaannenin sayısı. Son karta bak: Babaannenin sayısına ne oluyor?" }, // NEW
  exC105: {
    de: "105 liegt nach dem Halbieren auf dem Teller. Danach kommt noch eine Karte: Nimm deine Zahl weg.",
    tr: "Yarıya böldükten sonra tabakta 105 var. Ondan sonra bir kart daha geliyor: Kendi sayını çıkar.",
  }, // NEW
  exCOther: {
    de: "Schau auf die Karten. Omas Zahl ist im Sack, und der Sack geht am Ende weg. Was bleibt von Papas 10 Nüssen?",
    tr: "Kartlara bak. Babaannenin sayısı torbada ve torba sonunda gidiyor. Babanın 10 cevizinden ne kalır?",
  }, // NEW
  exLastDo: { de: "Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  helpExDone: { de: "Fertig, gut gemacht! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti, aferin! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW

  // Practice, normal band
  pScene: (who: Who, add: number): Bi => ({
    de: `${whoDe(who)} hat einen Trick für dich: Verdopple, leg ${add} dazu, halbiere, nimm die Zahl weg. ${whoDe(who)}s Geheimzahl steckt im Sack. Was bleibt am Ende? Klick auf deinen Tipp.`,
    tr: `${trCap(who)} sana bir sihir numarası gösteriyor: İki katına çıkar, ${add} ekle, yarıya böl, sayıyı çıkar. ${trGenCap(who)} gizli sayısı torbada. Sonunda ne kalır? Tahminine tıkla.`,
  }), // NEW
  helpP: {
    de: "Oben stehen die Karten. Auf deinem Tablett liegt der zugebundene Sack. Klick zuerst auf deinen Tipp: Was bleibt am Ende? Dann spielst du die Karten.",
    tr: "Yukarıda kartlar var. Tepsinde bağlı torba duruyor. Önce tahminine tıkla: Sonunda ne kalır? Sonra kartları oynarsın.",
  }, // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  helpPDone: { de: "Fertig, gut gemacht! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti, aferin! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW

  // Steiler A: the tripling trick
  pTriple: (who: Who, add: number): Bi => ({
    de: `${whoDe(who)} hat einen Dreier-Trick: Verdreifache, leg ${add} dazu, teile durch 3, nimm die Zahl weg. Was bleibt am Ende? Klick auf deinen Tipp.`,
    tr: `${trCap(who)} üçlü bir numara biliyor: Üç katına çıkar, ${add} ekle, 3'e böl, sayıyı çıkar. Sonunda ne kalır? Tahminine tıkla.`,
  }), // NEW
  cardTriple: { de: "Verdreifache: Zieh den Sack auf beide Zwillingsplätze.", tr: "Üç katına çıkar: Torbayı iki ikiz yerine de sürükle." }, // NEW
  cardThirds: { de: "Teile durch 3: Zieh auf jeden der drei Teller einen Sack und eine Reihe.", tr: "3'e böl: Üç tabağın her birine bir torba ve bir sıra sürükle." }, // NEW
  tipThird: (t: number, add: number): Bi => ({
    de: `Am Ende sind es ${t}. Die ${add} Nüsse gehen auf drei Teller, und dein Teller behält ein Drittel davon.`,
    tr: `Sonunda ${t} kaldı. ${add} ceviz üç tabağa paylaşılıyor ve senin tabağında üçte biri kalıyor.`,
  }), // NEW

  // Steiler B: the reading trick
  pRead: (who: Who, add: number): Bi => ({
    de: `${whoDe(who)} spielt einen Lese-Trick: Verdopple, leg ${add} dazu, halbiere. Spiel die drei Karten mit ${whoDe(who)}s Sack. Verdopple zuerst.`,
    tr: `${trCap(who)} bir okuma numarası oynuyor: İki katına çıkar, ${add} ekle, yarıya böl. Üç kartı ${trGen(who)} torbasıyla oyna. Önce iki katına çıkar.`,
  }), // NEW
  readSays: (who: Who, r: number): Bi => ({
    de: `${whoDe(who)} sagt: Bei mir sind es ${r}. Wie viel ist im Sack? Zieh die Reihe Nüsse in den Korb, dann klick auf die Zahl im Sack.`,
    tr: `${trCap(who)} diyor ki: Bende ${r} var. Torbada kaç tane var? Ceviz sırasını sepete sürükle, sonra torbadaki sayıya tıkla.`,
  }), // NEW
  /** Added: the second sentence of readBagStays, as the hint of the row-away move. */
  hintRead: { de: "Zieh die Reihe Nüsse in den Korb.", tr: "Ceviz sırasını sepete sürükle." }, // NEW (added)
  /** Added: from readSays, as the hint of the reading pick. */
  hintReadPick: { de: "Klick auf die Zahl im Sack.", tr: "Torbadaki sayıya tıkla." }, // NEW (added)
  /** Added: the help of the reading pick, once the row is in the Korb. */
  helpReadPick: (who: Who, r: number): Bi => ({
    de: `${whoDe(who)} hat ${r} gesagt. Die Reihe ist schon im Korb. Wie viel ist im Sack allein? Klick auf die Zahl.`,
    tr: `${trCap(who)} ${r} dedi. Sıra artık sepette. Torbada tek başına kaç tane var? Sayıya tıkla.`,
  }), // NEW (added)
  readBagStays: { de: "Den Sack brauchen wir noch. Zieh die Reihe Nüsse in den Korb.", tr: "Torbaya daha ihtiyacımız var. Ceviz sırasını sepete sürükle." }, // NEW
  readRight: (who: Who, s: number, r: number): Bi => ({
    de: `${s}! ${whoDe(who)} macht den Sack auf: genau ${s}. Du hast es aus ${r} gelesen.`,
    tr: `${s}! ${trCap(who)} torbayı açıyor: tam ${s}. Bunu ${r} sayısından okudun.`,
  }), // NEW
  readOther: (r: number, b: number): Bi => ({
    de: `${r} ist der Sack mit der Reihe zusammen. Die Reihe hatte ${count(b, NUT).de}. Wie viel ist im Sack allein?`,
    tr: `${r}, torba ile sıra birlikte. Sırada ${b} ceviz vardı. Torbada tek başına kaç tane var?`,
  }), // NEW

  // Steiler C: the contrast, the bag stays
  pContrast: (who: Who, add: number): Bi => ({
    de: `${whoDe(who)} ändert die letzte Karte: Verdopple, leg ${add} dazu, halbiere, leg deine Zahl dazu. Weisst du das Ende schon vorher? Klick auf deine Antwort.`,
    tr: `${trCap(who)} son kartı değiştiriyor: İki katına çıkar, ${add} ekle, yarıya böl, kendi sayını ekle. Sonucu önceden biliyor musun? Cevabına tıkla.`,
  }), // NEW
  /** Added: the last sentence of pContrast, as the hint of the choice. */
  hintAnswer: { de: "Klick auf deine Antwort.", tr: "Cevabına tıkla." }, // NEW (added)
  cAlways: { de: "Ja, immer gleich viel", tr: "Evet, hep aynı" }, // NEW
  cDepends: { de: "Es kommt auf die Zahl im Sack an", tr: "Torbadaki sayıya bağlı" }, // NEW
  cardAddOwn: { de: "Leg deine Zahl dazu: Zieh den Sack vom Zwillingsplatz auf den Teller.", tr: "Kendi sayını ekle: İkiz yerindeki torbayı tabağa sürükle." }, // NEW
  cEnd: (who: Who, s: number, half: number, end: number): Bi => ({
    de: `Zwei Säcke und ${half} Nüsse bleiben liegen. ${whoDe(who)} macht die Säcke auf: ${s} und ${s}, zusammen mit den Nüssen ${end}.`, // num-ok: half is 2 to 5
    tr: `İki torba ve ${half} ceviz kaldı. ${trCap(who)} torbaları açıyor: ${s} ve ${s}, cevizlerle birlikte ${end}.`,
  }), // NEW
  cRight: {
    de: "Genau! Bei dieser Karte bleiben die Säcke liegen. Darum hängt das Ende von der Zahl im Sack ab. Bei Papas Trick gehen sie weg.",
    tr: "Aynen! Bu kartla torbalar tabakta kalıyor. Bu yüzden sonuç torbadaki sayıya bağlı. Babanın numarasında ise gidiyorlar.",
  }, // NEW
  cAlwaysGentle: {
    de: "Schau auf den Teller: Zwei Säcke liegen noch da. Mit mehr im Sack gibt es am Ende mehr. Darum hängt das Ende von der Zahl im Sack ab.",
    tr: "Tabağa bak: İki torba hâlâ orada. Torbada daha çok olursa sonunda da daha çok olur. Bu yüzden sonuç torbadaki sayıya bağlı.",
  }, // NEW
  helpContrast: {
    de: "Die letzte Karte heisst hier: Leg deine Zahl dazu. Überleg: Geht der Sack am Ende weg, oder bleibt er da? Klick auf eine der zwei Antworten.",
    tr: "Burada son kart diyor ki: Kendi sayını ekle. Düşün: Torba sonunda gidiyor mu, yoksa kalıyor mu? İki cevaptan birine tıkla.",
  }, // NEW

  /** The text on the trick cards and the example A choice cards. Not spoken. */
  card: {
    double: { de: "Verdopple", tr: "İki katına çıkar" }, // NEW
    add: (n: number): Bi => ({ de: `Leg ${n} dazu`, tr: `${n} ekle` }), // NEW
    addFr: (n: number): Bi => ({ de: `Leg ${n} Franken dazu`, tr: `${n} lira ekle` }), // NEW
    halve: { de: "Halbiere", tr: "Yarıya böl" }, // NEW
    away: { de: "Nimm deine Zahl weg", tr: "Kendi sayını çıkar" }, // NEW
    /** Added: the card as the spoken lines of example A and practice name it ("nimm die Zahl weg"). */
    awayThe: { de: "Nimm die Zahl weg", tr: "Sayıyı çıkar" }, // NEW (added)
    awayPurse: { de: "Nimm das Portemonnaie weg", tr: "Cüzdanı çıkar" }, // NEW
    triple: { de: "Verdreifache", tr: "Üç katına çıkar" }, // NEW
    third: { de: "Teile durch 3", tr: "3'e böl" }, // NEW
    addOwn: { de: "Leg deine Zahl dazu", tr: "Kendi sayını ekle" }, // NEW
  },

  /** Names of pieces and places for screen readers, and the tip chip. Not spoken. */
  label: {
    tray: { de: "Dein Tablett", tr: "Tepsin" }, // NEW
    twin: { de: "Zwillingsplatz", tr: "İkiz yeri" }, // NEW
    bowl: (n: number): Bi => ({ de: `Schale mit ${count(n, NUT).de}`, tr: `İçinde ${n} ceviz olan kâse` }), // NEW
    plateMe: { de: "Dein Teller", tr: "Senin tabağın" }, // NEW
    platePapa: { de: "Papas Teller", tr: "Babanın tabağı" }, // NEW
    plateOf: (who: Who): Bi => ({ de: `Teller für ${whoDe(who)}`, tr: `${trGenCap(who)} tabağı` }), // NEW
    plateKitty: { de: "Teller für KI-tty", tr: "KI-tty'nin tabağı" }, // NEW
    korb: { de: "Korb", tr: "Sepet" }, // NEW
    bagOpen: { de: "Offener Stoffsack", tr: "Açık bez torba" }, // NEW
    bagClosed: { de: "Zugebundener Sack", tr: "Bağlı torba" }, // NEW
    pile: (n: number): Bi => ({ de: `Haufen mit ${count(n, NUT).de}`, tr: `${n} cevizlik yığın` }), // NEW
    row: (n: number): Bi => ({ de: `Reihe mit ${count(n, NUT).de}`, tr: `${n} cevizlik sıra` }), // NEW
    nut: { de: "Baumnuss", tr: "Ceviz" }, // NEW
    five: { de: "Fünferpäckli", tr: "Beşli paket" }, // NEW
    purse: { de: "Portemonnaie", tr: "Cüzdan" }, // NEW
    tip: (t: number): Bi => ({ de: `Dein Tipp: ${t}`, tr: `Tahminin: ${t}` }), // NEW
    /** Added: the name of the prediction row (NumberChoices label). */
    tipRow: { de: "Dein Tipp", tr: "Tahminin" }, // NEW (added)
    /** Added: the name of example A's add-card choice row. */
    addChoice: { de: "Deine zweite Karte", tr: "İkinci kartın" }, // NEW (added)
  },
} as const;
