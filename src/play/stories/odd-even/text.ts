// Story "odd-even": socks in pairs, gerade and ungerade. Every line here is NEW: a draft without a
// native-speaker review (ADR-0015). KIT lines (start, back, again, steeper) come from the kit.
import type { Bi } from "../../kit/index.ts";

const ORD: readonly Bi[] = [
  { de: "ersten", tr: "birinci" }, // NEW
  { de: "zweiten", tr: "ikinci" }, // NEW
];
const ord = (i: number): Bi => ORD[i - 1] ?? { de: String(i), tr: String(i) };

export const T = {
  title: { de: "Gerade oder ungerade?", tr: "Çift mi, tek mi?" }, // NEW
  intro: {
    de: "Miau! Mama hat gewaschen. An der Wäscheleine hängen Papas Socken, alle gleich. Hilfst du mir, sie zu Paaren zu legen?",
    tr: "Miyav! Anne çamaşır yıkadı. İpte babanın çorapları asılı, hepsi aynı. Onları çift çift eşleştirmeme yardım eder misin?",
  }, // NEW
  pair6: {
    de: "Hier hängen 6 Socken. Leg immer 2 Socken in ein Fach. Bleibt eine allein?",
    tr: "Burada 6 çorap asılı. Her bölmeye 2 çorap koy. Yalnız kalan olacak mı?",
  }, // NEW
  doPair: {
    de: "Zieh eine Socke in ein Fach. Oder klick zuerst die Socke, dann den Platz.",
    tr: "Bir çorabı bir bölmeye sürükle. Ya da önce çoraba, sonra boş bir yere tıkla.",
  }, // NEW
  // KI-tty shows the first move herself, then it is her turn.
  pairShow: {
    de: "Schau zu, ich zeige es dir. Ich nehme eine Socke von der Leine und lege sie in das erste Fach.",
    tr: "İzle, sana göstereyim. İpten bir çorap alıp ilk bölmeye koyuyorum.",
  }, // NEW
  pairYou: {
    de: "Jetzt du! Zieh die nächste Socke in ein Fach. Oder klick zuerst die Socke und dann einen freien Platz.",
    tr: "Şimdi sen! Sıradaki çorabı bir bölmeye sürükle. Ya da önce çoraba, sonra boş bir yere tıkla.",
  }, // NEW
  doWatch: { de: "Schau zu: KI-tty legt die erste Socke ins Fach.", tr: "İzle: KI-tty ilk çorabı bölmeye koyuyor." }, // NEW
  helpWatch: {
    de: "Schau mir zu. Ich lege die erste Socke in ein Fach. Dann bist du dran.",
    tr: "Beni izle. İlk çorabı bir bölmeye koyuyorum. Sonra sıra sende.",
  }, // NEW
  helpPair: {
    de: "Oben an der Leine hängen die Socken. Unten sind die Fächer, in jedes Fach passen 2 Socken. Zieh eine Socke auf einen leeren Platz, oder klick zuerst die Socke und dann den Platz.",
    tr: "Yukarıda ipte çoraplar asılı. Aşağıda bölmeler var, her bölmeye 2 çorap sığar. Bir çorabı boş bir yere sürükle ya da önce çoraba, sonra o yere tıkla.",
  }, // NEW
  even6: {
    de: "6 Socken, 3 Paare, und keine bleibt allein. So eine Zahl heisst gerade.",
    tr: "6 çorap, 3 çift ve hiçbiri yalnız kalmadı. Böyle bir sayıya çift sayı denir.",
  }, // NEW
  pair7: {
    de: "Oh, da hängt noch eine Socke! Jetzt sind es 7. Zieh die Socken wieder zu zweit in die Fächer.",
    tr: "Aa, bir çorap daha var! Şimdi 7 tane. Çorapları yine ikişer ikişer bölmelere sürükle.",
  }, // NEW
  odd7: {
    de: "3 Paare, und eine Socke bleibt allein. Sie hat keinen Partner. So eine Zahl heisst ungerade.",
    tr: "3 çift ve bir çorap yalnız kaldı. Eşi yok. Böyle bir sayıya tek sayı denir.",
  }, // NEW
  taken: { de: "Da liegt schon eine Socke. Nimm einen freien Platz.", tr: "Orada zaten bir çorap var. Boş bir yer seç." }, // NEW
  sock: { de: "Socke an der Leine", tr: "İpteki çorap" }, // NEW
  slot: (i: number): Bi => ({ de: `Freier Platz im Fach ${i}`, tr: `${i}. bölmede boş yer` }), // NEW
  sockIn: (i: number): Bi => ({ de: `Socke im Fach ${i}`, tr: `${i}. bölmedeki çorap` }), // NEW
  even: { de: "gerade", tr: "çift" }, // NEW
  odd: { de: "ungerade", tr: "tek" }, // NEW

  // KI-tty errs on purpose: odd plus odd.
  claimScene: {
    de: "Oma bringt noch zwei Körbe. Im ersten sind 3 Socken, im zweiten 5. In beiden bleibt eine Socke allein.",
    tr: "Babaanne iki sepet daha getirdi. Birincisinde 3 çorap, ikincisinde 5 çorap var. İkisinde de bir çorap yalnız kalıyor.",
  }, // NEW
  claim: {
    de: "Ich weiss es schon: 3 plus 5 muss ungerade sein. Es sind ja zwei ungerade Zahlen!",
    tr: "Ben biliyorum: 3 artı 5 kesin tek olur. Çünkü ikisi de tek sayı!",
  }, // NEW
  claimAsk: {
    de: "Hab ich recht? Ist 3 plus 5 gerade oder ungerade? Klick auf deine Antwort.",
    tr: "Haklı mıyım? 3 artı 5 çift mi, tek mi? Cevabına tıkla.",
  }, // NEW
  pickEven: {
    de: "Du glaubst, es ist gerade? Zeig es mir! Zieh die einsame Socke aus dem ersten Korb zur einsamen Socke im zweiten Korb.",
    tr: "Çift mi diyorsun? Göster bana! Birinci sepetteki yalnız çorabı ikinci sepetteki yalnız çorabın yanına sürükle.",
  }, // NEW
  pickOdd: {
    de: "Wir zwei denken das Gleiche. Probieren wir es aus: Zieh die einsame Socke aus dem ersten Korb zur einsamen Socke im zweiten Korb.",
    tr: "İkimiz de aynı şeyi düşünüyoruz. Hadi deneyelim: Birinci sepetteki yalnız çorabı ikinci sepetteki yalnız çorabın yanına sürükle.",
  }, // NEW
  doPick: { de: "Klick auf gerade oder auf ungerade.", tr: "Çift ya da tek düğmesine tıkla." }, // NEW
  doJoinClaim: {
    de: "Zieh die einsame Socke zur einsamen Socke im anderen Korb.",
    tr: "Yalnız çorabı öbür sepetteki yalnız çorabın yanına sürükle.",
  }, // NEW
  helpClaim: {
    de: "Ich sage, 3 plus 5 ist ungerade. Stimmt das? Du entscheidest. Klick auf gerade oder auf ungerade.",
    tr: "Ben 3 artı 5 tek diyorum. Doğru mu? Sen karar ver. Çift ya da tek düğmesine tıkla.",
  }, // NEW
  helpJoinClaim: {
    de: "Im ersten Korb liegt eine Socke allein, im zweiten auch. Zieh die eine einsame Socke zur anderen. Oder klick sie an und dann die andere einsame Socke.",
    tr: "Birinci sepette bir çorap yalnız, ikincide de. Bir yalnız çorabı öbürünün yanına sürükle. Ya da önce ona, sonra öbür yalnız çoraba tıkla.",
  }, // NEW
  joined: {
    de: "Oh! Die zwei einsamen Socken sind jetzt ein Paar. Keine bleibt allein. Zählen wir die Paare.",
    tr: "Aa! İki yalnız çorap şimdi bir çift oldu. Hiçbiri yalnız kalmadı. Çiftleri sayalım.",
  }, // NEW
  fixedMe: {
    de: "4 Paare, 8 Socken. 3 plus 5 ist gerade! Ich habe mich vertan.",
    tr: "4 çift, 8 çorap. 3 artı 5 çift! Yanılmışım.",
  }, // NEW
  loneFrom: (i: number): Bi => ({ de: `Einsame Socke im ${ord(i).de} Korb`, tr: `${ord(i).tr} sepetteki yalnız çorap` }), // NEW
  placeIn: (i: number): Bi => ({ de: `Freier Platz im ${ord(i).de} Korb`, tr: `${ord(i).tr} sepette boş yer` }), // NEW
  basketN: (n: number): Bi => ({ de: `${n} Socken`, tr: `${n} çorap` }), // NEW
  newPair: { de: "neues Paar", tr: "yeni çift" }, // NEW

  // WHY
  whyA: {
    de: "In jeder ungeraden Zahl bleibt genau eine Socke allein. Zwei einsame Socken werden ein Paar.",
    tr: "Her tek sayıda tam bir çorap yalnız kalır. İki yalnız çorap bir çift olur.",
  }, // NEW
  whyB: { de: "Zwei Zahlen zusammen geben immer eine gerade Zahl.", tr: "İki sayı toplanınca hep çift sayı çıkar." }, // NEW
  whyC: { de: "Das ist Zufall. Bei 3 und 5 hat es zufällig geklappt.", tr: "Bu bir tesadüf. 3 ve 5'te öyle denk geldi." }, // NEW
  gentleB: {
    de: "Hmm, schau dir 2 plus 1 an: 1 Paar, und eine Socke bleibt allein. Es kommt auf die einsamen Socken an.",
    tr: "Hmm, 2 artı 1'e bak: 1 çift ve bir çorap yalnız kalıyor. Önemli olan yalnız çoraplar.",
  }, // NEW
  gentleC: {
    de: "Hmm, probieren wir 7 plus 1. Bei 7 bleibt eine allein, bei 1 auch. Zusammen werden sie ein Paar. Das klappt mit allen ungeraden Zahlen.",
    tr: "Hmm, 7 artı 1'i deneyelim. 7'de bir çorap yalnız kalıyor, 1'de de. Birleşince bir çift oluyorlar. Bu bütün tek sayılarla olur.",
  }, // NEW
  whyRight: {
    de: "Schnurr! Genau! Jede ungerade Zahl bringt eine einsame Socke mit. Zwei einsame Socken finden sich immer.",
    tr: "Mır mır! Bildin! Her tek sayı bir yalnız çorap getirir. İki yalnız çorap her zaman birbirini bulur.",
  }, // NEW
  helpWhy: {
    de: "Hier sind drei Karten mit Gründen. Welcher Grund erklärt, warum 3 plus 5 gerade ist? Du wählst. Klick auf eine Karte.",
    tr: "Burada nedenleri yazan üç kart var. Hangisi 3 artı 5'in neden çift olduğunu açıklıyor? Sen seç. Bir karta tıkla.",
  }, // NEW

  // She predicts even plus odd before trying it.
  predictScene: {
    de: "Jetzt bringt Opa zwei Körbe: 4 Socken und 3 Socken. Bevor wir es ausprobieren: Ist 4 plus 3 gerade oder ungerade? Klick auf deine Antwort.",
    tr: "Şimdi Dede iki sepet getirdi: 4 çorap ve 3 çorap. Denemeden önce: 4 artı 3 çift mi, tek mi? Cevabına tıkla.",
  }, // NEW
  predictGo: {
    de: "Gut, jetzt prüfen wir. Zieh die einsame Socke aus dem Korb mit 3 Socken auf den leeren Platz im Korb mit 4 Socken.",
    tr: "Güzel, şimdi kontrol edelim. 3 çoraplı sepetteki yalnız çorabı 4 çoraplı sepetteki boş yere sürükle.",
  }, // NEW
  doJoinPredict: {
    de: "Zieh die einsame Socke auf den leeren Platz im anderen Korb.",
    tr: "Yalnız çorabı öbür sepetteki boş yere sürükle.",
  }, // NEW
  helpPredict: {
    de: "Opa bringt 4 Socken und 3 Socken. Was glaubst du: gerade oder ungerade? Klick auf deine Antwort, dann prüfen wir es zusammen.",
    tr: "Dede 4 çorap ve 3 çorap getirdi. Sence çift mi, tek mi? Cevabına tıkla, sonra birlikte kontrol ederiz.",
  }, // NEW
  helpJoinPredict: {
    de: "Im Korb mit 3 Socken liegt eine Socke allein. Im Korb mit 4 Socken ist ein leerer Platz. Zieh die einsame Socke dorthin, oder klick sie an und dann den leeren Platz.",
    tr: "3 çoraplı sepette bir çorap yalnız. 4 çoraplı sepette boş bir yer var. Yalnız çorabı oraya sürükle ya da önce ona, sonra boş yere tıkla.",
  }, // NEW
  predictOdd: {
    de: "Genau, wie du gesagt hast! Die einsame Socke sucht einen Partner, aber im anderen Korb ist keine allein. 4 plus 3 gibt 7: ungerade.",
    tr: "Aynen dediğin gibi! Yalnız çorap eş arıyor ama öbür sepette yalnız çorap yok. 4 artı 3, 7 eder: tek.",
  }, // NEW
  predictEven: {
    de: "Hmm, schau: Die einsame Socke sucht und sucht, aber im anderen Korb ist keine allein. Sie bleibt allein. 4 plus 3 gibt 7: ungerade.",
    tr: "Hmm, bak: Yalnız çorap arıyor, arıyor ama öbür sepette yalnız çorap yok. Yalnız kalıyor. 4 artı 3, 7 eder: tek.",
  }, // NEW

  // The idea and what it is good for.
  idea: {
    de: "Gerade Zahlen sind lauter Paare, ungerade haben eine Socke allein. Darum weisst du schon vor dem Rechnen, ob eine Summe gerade ist.",
    tr: "Çift sayılar hep çiftlerden oluşur, tek sayılarda bir çorap yalnız kalır. Bu yüzden toplamın çift olup olmadığını hesaplamadan bilirsin.",
  }, // NEW
  useful: {
    de: "Das hilft wirklich. Rechnest du 37 plus 48 und bekommst eine gerade Zahl? Dann hast du dich verrechnet. Computer prüfen so auch, ob in einer Nachricht etwas verloren ging.",
    tr: "Bu gerçekten işe yarar. 37 artı 48'i hesaplayıp çift bir sayı mı buldun? O zaman bir hata yapmışsın. Bilgisayarlar da bir mesajda bir şey kaybolmuş mu diye böyle kontrol eder.",
  }, // NEW
  ruleOO: { de: "ungerade + ungerade = gerade", tr: "tek + tek = çift" }, // NEW
  ruleEO: { de: "gerade + ungerade = ungerade", tr: "çift + tek = tek" }, // NEW
  ruleEE: { de: "gerade + gerade = gerade", tr: "çift + çift = çift" }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben? Du wählst: Klick auf einen Knopf.",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin? Sen seç: Bir düğmeye tıkla.",
  }, // NEW
  doMore: { de: "Du wählst: noch ein Beispiel, oder selber üben.", tr: "Sen seç: bir örnek daha ya da kendin dene." }, // NEW
  helpMore: {
    de: "Du darfst wählen. «Noch ein Beispiel» zeigt dir eine neue Geschichte. «Nochmal mit neuen Zahlen» heisst: Du übst selber.",
    tr: "Seçebilirsin. «Bir örnek daha» sana yeni bir hikâye gösterir. «Yeni sayılarla bir daha» ise kendin denemek demek.",
  }, // NEW

  walk: {
    intro: {
      de: "Heute macht deine Klasse einen Ausflug, und Mama hilft mit. 15 Kinder stellen sich zu zweit auf. Findet jedes Kind eine Hand? Klick auf deine Antwort.",
      tr: "Bugün sınıfın geziye çıkıyor, anne de yardım ediyor. 15 çocuk ikişerli sıraya giriyor. Her çocuk tutacak bir el bulur mu? Cevabına tıkla.",
    }, // NEW
    doPick: { de: "Klick auf deine Antwort.", tr: "Cevabına tıkla." }, // NEW
    helpPick: {
      de: "15 Kinder stellen sich zu zweit auf. Findet jedes Kind eine Hand, oder bleibt ein Kind allein? Du entscheidest: Klick auf deine Antwort.",
      tr: "15 çocuk ikişerli sıraya giriyor. Her çocuk bir el bulur mu, yoksa bir çocuk yalnız mı kalır? Sen karar ver: Cevabına tıkla.",
    }, // NEW
    helpLine: {
      de: "Klick auf den Knopf «Zu zweit aufstellen». Dann stellen sich die Kinder in Paaren auf, und wir zählen zusammen.",
      tr: "«İkişerli sıraya gir» düğmesine tıkla. Sonra çocuklar ikişer ikişer dizilir ve birlikte sayarız.",
    }, // NEW
    all: { de: "Alle finden eine Hand", tr: "Herkes bir el bulur" }, // NEW
    one: { de: "Ein Kind bleibt allein", tr: "Bir çocuk yalnız kalır" }, // NEW
    lineBtn: { de: "Zu zweit aufstellen", tr: "İkişerli sıraya gir" }, // NEW
    doLine: { de: "Klick auf «Zu zweit aufstellen».", tr: "«İkişerli sıraya gir» düğmesine tıkla." }, // NEW
    countIt: { de: "Zählen wir die Paare.", tr: "Çiftleri sayalım." }, // NEW
    resRight: {
      de: "Genau! 7 Paare, und ein Kind bleibt allein. Mama nimmt es an die Hand.",
      tr: "Bildin! 7 çift ve bir çocuk yalnız kaldı. Anne onun elini tutuyor.",
    }, // NEW
    resOther: {
      de: "Hmm, schau: 7 Paare, und ein Kind bleibt übrig. Mama nimmt es an die Hand.",
      tr: "Hmm, bak: 7 çift ve bir çocuk açıkta kaldı. Anne onun elini tutuyor.",
    }, // NEW
    tip: {
      de: "Ein Trick: 15 ist 10 und 5. Die 10 geht in Paare auf. Es kommt nur auf die 5 an, und 5 ist ungerade.",
      tr: "Bir püf noktası: 15, 10 ile 5'ten oluşur. 10 tam çiftlere ayrılır. Önemli olan 5, 5 de tek.",
    }, // NEW
    kids: { de: "15 Kinder", tr: "15 çocuk" }, // NEW
  },

  shoes: {
    intro: {
      de: "Am Abend stehen an der Tür die Schuhe von Papa, Mama, Opa und Oma. Ist die Zahl der Schuhe gerade oder ungerade? Klick auf deine Antwort.",
      tr: "Akşam kapının önünde babanın, annenin, dedenin ve babaannenin ayakkabıları duruyor. Ayakkabıların sayısı çift mi, tek mi? Cevabına tıkla.",
    }, // NEW
    helpDoor: {
      de: "An der Tür stehen die Schuhe von Papa, Mama, Opa und Oma. Ist die Zahl der Schuhe gerade oder ungerade? Klick auf deine Antwort, dann zählen wir.",
      tr: "Kapının önünde babanın, annenin, dedenin ve babaannenin ayakkabıları duruyor. Ayakkabıların sayısı çift mi, tek mi? Cevabına tıkla, sonra sayarız.",
    }, // NEW
    helpShop: {
      de: "Im Regal stehen 100 Schuhe, immer zwei zusammen. Ist 100 gerade oder ungerade? Du musst nicht zählen. Klick auf deine Antwort.",
      tr: "Rafta 100 ayakkabı var, hep ikişer ikişer. 100 çift mi, tek mi? Saymana gerek yok. Cevabına tıkla.",
    }, // NEW
    countIt: { de: "Zählen wir zusammen.", tr: "Birlikte sayalım." }, // NEW
    counted: {
      de: "8 Schuhe, 4 Paare: gerade! Schuhe kommen immer zu zweit.",
      tr: "8 ayakkabı, 4 çift: çift! Ayakkabılar hep ikişer gelir.",
    }, // NEW
    shop: {
      de: "Im Schuhladen stehen 100 Schuhe im Regal, immer paarweise. Ist 100 gerade oder ungerade? Ohne zu zählen! Klick auf deine Antwort.",
      tr: "Ayakkabı dükkânında rafta 100 ayakkabı var, hepsi çift çift. 100 çift mi, tek mi? Saymadan! Cevabına tıkla.",
    }, // NEW
    hundredRight: {
      de: "Genau! 100 sind 10 Zehner, und jeder Zehner hat 5 Paare.",
      tr: "Bildin! 100, 10 tane onluktur ve her onluk 5 çifttir.",
    }, // NEW
    hundredOther: {
      de: "Hmm, schau: 100 sind 10 Zehner, und jeder Zehner hat 5 Paare.",
      tr: "Hmm, bak: 100, 10 tane onluktur ve her onluk 5 çifttir.",
    }, // NEW
    tip: {
      de: "Nur Paare, also gerade. Bei grossen Zahlen reicht die letzte Ziffer: 100 endet auf 0, und 0 ist gerade.",
      tr: "Sadece çiftler var, yani çift. Büyük sayılarda son basamak yeter: 100 sıfırla biter, sıfır da çift.",
    }, // NEW
    door: { de: "Schuhe an der Tür", tr: "Kapıdaki ayakkabılar" }, // NEW
    ten: { de: "Ein Zehner: 5 Paare Schuhe", tr: "Bir onluk: 5 çift ayakkabı" }, // NEW
  },

  // Practice
  pAsk: (a: number, b: number): Bi => ({
    de: `Neue Körbe! ${a} plus ${b}. Gerade oder ungerade? Klick auf deine Antwort.`,
    tr: `Yeni sepetler! ${a} artı ${b}. Çift mi, tek mi? Cevabına tıkla.`,
  }), // NEW
  pAskBig: (a: number, b: number): Bi => ({
    de: `Grosse Zahlen! ${a} plus ${b}. Gerade oder ungerade? Tipp: Nur die letzten Ziffern zählen. Klick auf deine Antwort.`,
    tr: `Büyük sayılar! ${a} artı ${b}. Çift mi, tek mi? İpucu: Sadece son basamaklar önemli. Cevabına tıkla.`,
  }), // NEW
  pAskTimes: (a: number, g: number): Bi => ({
    de: `${g} Säcke mit je ${a} Socken. Sind es zusammen gerade oder ungerade viele? Klick auf deine Antwort.`,
    tr: `${g} torba, her birinde ${a} çorap. Hepsi birlikte çift mi, tek mi? Cevabına tıkla.`,
  }), // NEW
  pCheck: {
    de: "Jetzt prüfen wir mit den Paaren. Klick auf «Zusammenlegen», dann kommen die Körbe zusammen.",
    tr: "Şimdi çiftlerle kontrol edelim. «Birleştir» düğmesine tıkla, sepetler bir araya gelsin.",
  }, // NEW
  pCheckBig: (da: number, db: number): Bi => ({
    de: `Hunderter und Zehner sind lauter Paare. Übrig bleiben nur ${da} und ${db}. Klick auf «Zusammenlegen».`,
    tr: `Yüzlükler ve onluklar hep çiftlerden oluşur. Geriye sadece ${da} ve ${db} kalır. «Birleştir» düğmesine tıkla.`,
  }), // NEW
  pCheckTimes: (g: number): Bi => ({
    de: `In jedem Sack bleibt eine Socke allein, also ${g} einsame Socken. Klick auf «Zusammenlegen».`,
    tr: `Her torbada bir çorap yalnız kalır, yani ${g} yalnız çorap. «Birleştir» düğmesine tıkla.`,
  }), // NEW
  joinBtn: { de: "Zusammenlegen", tr: "Birleştir" }, // NEW
  doJoinBtn: { de: "Klick auf «Zusammenlegen».", tr: "«Birleştir» düğmesine tıkla." }, // NEW
  helpRound: {
    de: "Oben steht die Rechnung. Ist das Ergebnis gerade oder ungerade? Du musst nicht rechnen: Denk an die einsamen Socken. Klick auf deine Antwort.",
    tr: "Yukarıda işlem yazıyor. Sonuç çift mi, tek mi? Hesaplamana gerek yok: Yalnız çorapları düşün. Cevabına tıkla.",
  }, // NEW
  helpRoundBig: {
    de: "Bei grossen Zahlen schau nur die rote letzte Ziffer an. Ist sie ungerade, bringt sie eine einsame Socke mit. Klick auf gerade oder auf ungerade.",
    tr: "Büyük sayılarda sadece kırmızı son basamağa bak. Tekse, bir yalnız çorap getirir. Çift ya da tek düğmesine tıkla.",
  }, // NEW
  helpRoundTimes: {
    de: "In jedem Sack ist eine ungerade Anzahl Socken, also bleibt in jedem Sack eine Socke allein. Wie viele einsame Socken sind das? Klick auf gerade oder auf ungerade.",
    tr: "Her torbada tek sayıda çorap var, yani her torbada bir çorap yalnız kalır. Kaç yalnız çorap var? Çift ya da tek düğmesine tıkla.",
  }, // NEW
  helpRoundJoin: {
    de: "Jetzt prüfen wir. Klick auf den gelben Knopf «Zusammenlegen». Dann siehst du, ob eine Socke allein bleibt.",
    tr: "Şimdi kontrol edelim. Sarı «Birleştir» düğmesine tıkla. O zaman yalnız çorap kalıp kalmadığını görürsün.",
  }, // NEW
  doAgain: { de: "Du wählst: neue Zahlen, steiler, oder noch ein Beispiel.", tr: "Sen seç: yeni sayılar, daha zor ya da bir örnek daha." }, // NEW
  helpAgain: {
    de: "Du darfst wählen. «Nochmal mit neuen Zahlen» bringt neue Körbe. «Steiler» macht es schwieriger. «Noch ein Beispiel» zeigt dir eine neue Geschichte.",
    tr: "Seçebilirsin. «Yeni sayılarla bir daha» yeni sepetler getirir. «Daha zor» işi zorlaştırır. «Bir örnek daha» sana yeni bir hikâye gösterir.",
  }, // NEW
  onlyLast: (n: number): Bi => ({ de: `${n}: nur die ${n % 10} zählt`, tr: `${n}: sadece ${n % 10} önemli` }), // NEW
  bag: (a: number): Bi => ({ de: `Sack mit ${a} Socken`, tr: `${a} çoraplı torba` }), // NEW
  loneSocks: { de: "die einsamen Socken", tr: "yalnız çoraplar" }, // NEW
  resEven: { de: "Keine Socke bleibt allein. Gerade!", tr: "Hiç yalnız çorap kalmadı. Çift!" }, // NEW
  resOdd: { de: "Eine Socke bleibt allein. Ungerade!", tr: "Bir çorap yalnız kaldı. Tek!" }, // NEW
  pSame: { de: "Genau wie du gesagt hast!", tr: "Aynen dediğin gibi!" }, // NEW
  pOther: { de: "Hmm, zählen wir die Paare und schauen, ob eine Socke allein bleibt.", tr: "Hmm, çiftleri sayalım ve yalnız çorap kalıyor mu bakalım." }, // NEW
  pSum: (a: number, b: number, s: number): Bi => ({ de: `${a} plus ${b} gibt ${s}.`, tr: `${a} artı ${b}, ${s} eder.` }), // NEW
  pTimes: (a: number, g: number, p: number): Bi => ({ de: `${a} mal ${g} gibt ${p}.`, tr: `${a} kere ${g}, ${p} eder.` }), // NEW
  pMore: { de: "Willst du nochmal mit neuen Zahlen? Oder steiler?", tr: "Yeni sayılarla bir daha ister misin? Yoksa daha zor mu?" }, // NEW
};
