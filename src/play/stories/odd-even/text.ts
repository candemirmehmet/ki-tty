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
    tr: "Bir çorabı bir bölmeye sürükle. Ya da önce çoraba, sonra yerine tıkla.",
  }, // NEW
  even6: {
    de: "6 Socken, 3 Paare, und keine bleibt allein. So eine Zahl heisst gerade.",
    tr: "6 çorap, 3 çift ve hiçbiri yalnız kalmadı. Böyle bir sayıya çift sayı denir.",
  }, // NEW
  pair7: {
    de: "Oh, da hängt noch eine Socke! Jetzt sind es 7. Leg sie wieder zu Paaren.",
    tr: "Aa, bir çorap daha var! Şimdi 7 tane. Yine çift çift yerleştir.",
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
    tr: "Ben biliyorum: 3 artı 5 kesin tek olur. Sonuçta iki tane tek sayı var!",
  }, // NEW
  claimAsk: { de: "Hab ich recht? Ist 3 plus 5 gerade oder ungerade?", tr: "Haklı mıyım? 3 artı 5 çift mi, tek mi?" }, // NEW
  pickEven: {
    de: "Du glaubst gerade? Zeig es mir! Leg die einsame Socke zur anderen einsamen Socke.",
    tr: "Çift mi diyorsun? Göster bana! Yalnız çorabı öbür yalnız çorabın yanına koy.",
  }, // NEW
  pickOdd: {
    de: "Wir zwei denken das Gleiche. Probieren wir es aus: Leg die einsame Socke zur anderen einsamen Socke.",
    tr: "İkimiz de aynı şeyi düşünüyoruz. Hadi deneyelim: Yalnız çorabı öbür yalnız çorabın yanına koy.",
  }, // NEW
  doJoin: {
    de: "Zieh die einsame Socke hinüber. Oder klick zuerst die Socke, dann ihr Ziel.",
    tr: "Yalnız çorabı öbür tarafa sürükle. Ya da önce çoraba, sonra gideceği yere tıkla.",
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

  // She predicts even plus odd before trying it.
  predictScene: {
    de: "Jetzt bringt Opa zwei Körbe: 4 Socken und 3 Socken. Bevor wir es ausprobieren: Ist 4 plus 3 gerade oder ungerade?",
    tr: "Şimdi dede iki sepet getirdi: 4 çorap ve 3 çorap. Denemeden önce: 4 artı 3 çift mi, tek mi?",
  }, // NEW
  predictGo: {
    de: "Gut, jetzt prüfen wir. Leg die einsame Socke in den anderen Korb.",
    tr: "Güzel, şimdi kontrol edelim. Yalnız çorabı öbür sepete koy.",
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
    de: "Das hilft wirklich: Rechnest du 37 plus 48 und bekommst eine gerade Zahl, weisst du sofort, dass du dich verrechnet hast. Computer prüfen so auch, ob in einer Nachricht etwas verloren ging.",
    tr: "Bu gerçekten işe yarar: 37 artı 48'i hesaplayıp çift bir sayı bulursan, hemen bir hata yaptığını anlarsın. Bilgisayarlar da bir mesajda bir şey kaybolmuş mu diye böyle kontrol eder.",
  }, // NEW
  ruleOO: { de: "ungerade + ungerade = gerade", tr: "tek + tek = çift" }, // NEW
  ruleEO: { de: "gerade + ungerade = ungerade", tr: "çift + tek = tek" }, // NEW
  ruleEE: { de: "gerade + gerade = gerade", tr: "çift + çift = çift" }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW

  walk: {
    intro: {
      de: "Heute macht deine Klasse einen Ausflug, und Mama hilft mit. 15 Kinder stellen sich zu zweit auf. Findet jedes Kind eine Hand?",
      tr: "Bugün sınıfın geziye çıkıyor, anne de yardım ediyor. 15 çocuk ikişerli sıraya giriyor. Her çocuk tutacak bir el bulur mu?",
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
      de: "Am Abend stehen an der Tür die Schuhe von Papa, Mama, Opa und Oma. Ist die Zahl der Schuhe gerade oder ungerade?",
      tr: "Akşam kapının önünde babanın, annenin, dedenin ve babaannenin ayakkabıları duruyor. Ayakkabıların sayısı çift mi, tek mi?",
    }, // NEW
    countIt: { de: "Zählen wir zusammen.", tr: "Birlikte sayalım." }, // NEW
    counted: {
      de: "8 Schuhe, 4 Paare: gerade! Schuhe kommen immer zu zweit.",
      tr: "8 ayakkabı, 4 çift: çift! Ayakkabılar hep ikişer gelir.",
    }, // NEW
    shop: {
      de: "Im Schuhladen stehen 100 Schuhe im Regal, immer paarweise. Ist 100 gerade? Ohne zu zählen!",
      tr: "Ayakkabı dükkânında rafta 100 ayakkabı var, hepsi çift çift. 100 çift mi? Saymadan!",
    }, // NEW
    hundredRight: {
      de: "Genau! 100 sind 10 Zehner, und jeder Zehner sind 5 Paare.",
      tr: "Bildin! 100, 10 tane onluktur ve her onluk 5 çifttir.",
    }, // NEW
    hundredOther: {
      de: "Hmm, schau: 100 sind 10 Zehner, und jeder Zehner sind 5 Paare.",
      tr: "Hmm, bak: 100, 10 tane onluktur ve her onluk 5 çifttir.",
    }, // NEW
    tip: {
      de: "Nur Paare, also gerade. Bei grossen Zahlen reicht die letzte Ziffer: 100 endet mit 0, und 0 ist gerade.",
      tr: "Sadece çiftler var, yani çift. Büyük sayılarda son basamak yeter: 100 sıfırla biter, sıfır da çift.",
    }, // NEW
    door: { de: "Schuhe an der Tür", tr: "Kapıdaki ayakkabılar" }, // NEW
    ten: { de: "Ein Zehner: 5 Paare Schuhe", tr: "Bir onluk: 5 çift ayakkabı" }, // NEW
  },

  // Practice
  pAsk: (a: number, b: number): Bi => ({
    de: `Neue Körbe! ${a} plus ${b}. Gerade oder ungerade? Was glaubst du?`,
    tr: `Yeni sepetler! ${a} artı ${b}. Çift mi, tek mi? Sence?`,
  }), // NEW
  pAskBig: (a: number, b: number): Bi => ({
    de: `Grosse Zahlen! ${a} plus ${b}. Gerade oder ungerade? Tipp: Nur die letzten Ziffern zählen.`,
    tr: `Büyük sayılar! ${a} artı ${b}. Çift mi, tek mi? İpucu: Sadece son basamaklar önemli.`,
  }), // NEW
  pAskTimes: (a: number, g: number): Bi => ({
    de: `${g} Säcke mit je ${a} Socken. Sind es zusammen gerade oder ungerade viele?`,
    tr: `${g} torba, her birinde ${a} çorap. Hepsi birlikte çift mi, tek mi?`,
  }), // NEW
  pCheck: { de: "Jetzt prüfen wir mit den Paaren. Leg die Körbe zusammen.", tr: "Şimdi çiftlerle kontrol edelim. Sepetleri birleştir." }, // NEW
  pCheckBig: (da: number, db: number): Bi => ({
    de: `Hunderter und Zehner sind lauter Paare. Übrig bleiben nur ${da} und ${db}. Leg sie zusammen.`,
    tr: `Yüzlükler ve onluklar hep çiftlerden oluşur. Geriye sadece ${da} ve ${db} kalır. Onları birleştir.`,
  }), // NEW
  pCheckTimes: (g: number): Bi => ({
    de: `In jedem Sack bleibt eine Socke allein, also ${g} einsame Socken. Leg sie zusammen.`,
    tr: `Her torbada bir çorap yalnız kalır, yani ${g} yalnız çorap. Onları birleştir.`,
  }), // NEW
  joinBtn: { de: "Zusammenlegen", tr: "Birleştir" }, // NEW
  doJoinBtn: { de: "Klick auf «Zusammenlegen».", tr: "«Birleştir» düğmesine tıkla." }, // NEW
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
