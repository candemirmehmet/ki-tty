// Story 1, apples from Papa and Mama. Lines without a mark come from prototype/src/text.ts (reviewed
// module text); NEW lines are drafts without a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";
import { one, trToo } from "../../kit/numbers.ts";

export const T = {
  title: { de: "Spielt die Reihenfolge eine Rolle?", tr: "Sıra önemli mi?" },
  intro: {
    de: "Miau! Spielt die Reihenfolge eine Rolle? Komm, wir finden es heraus!",
    tr: "Miyav! Sıra önemli mi? Gel, birlikte bulalım!",
  },
  scene1: {
    de: "Miau! Papa gibt dir 2 Äpfel. Dann gibt dir Mama 3 Äpfel.",
    tr: "Miyav! Baba sana 2 elma veriyor. Sonra anne sana 3 elma veriyor.",
  },
  scene2: {
    de: "Und jetzt andersherum: Zuerst gibt dir Mama 3 Äpfel, dann Papa 2.",
    tr: "Şimdi tersini yapalım: Önce anne 3 elma veriyor, sonra baba 2 elma.",
  },
  doIt: { de: "Leg die Äpfel in deinen Korb.", tr: "Elmaları sepetine koy." },
  question: {
    de: "Zähl nach: Hast du beide Male gleich viele Äpfel? Gleich oder anders?",
    tr: "Say bakalım: İkisinde de aynı sayıda elma var mı? Aynı mı, farklı mı?",
  },
  whyA: { de: "Es sind die gleichen Äpfel. Nur die Reihenfolge ist anders.", tr: "Elmalar aynı. Sadece sıra farklı." },
  whyB: { de: "Mama gibt mehr, darum muss sie zuerst kommen.", tr: "Anne daha çok veriyor, o yüzden önce o vermeli." },
  whyC: { de: "Wer zuerst gibt, gibt mehr.", tr: "Önce veren daha çok vermiş olur." },
  right: {
    de: "Schnurr! Genau! 2 plus 3 gibt 5. 3 plus 2 gibt auch 5. Beim Zusammenzählen darfst du die Reihenfolge ändern: Es kommt gleich viel heraus.",
    tr: "Mır mır! Bildin! 2 artı 3, 5 eder. 3 artı 2 de 5 eder. Toplarken sırayı değiştirebilirsin: Sonuç aynı kalır.",
  },
  gentleSame: {
    de: "Hmm, lass uns zusammen zählen. Eins, zwei, drei, vier, fünf. Und im anderen Korb?",
    tr: "Hmm, hadi birlikte sayalım. Bir, iki, üç, dört, beş. Peki öbür sepette?",
  },
  gentleWhyC: {
    de: "Hmm, schau noch einmal. Sind es andere Äpfel, oder nur eine andere Reihenfolge?",
    tr: "Hmm, bir daha bak. Elmalar mı farklı, yoksa sadece sıra mı?",
  },
  gentleWhyB: {
    de: "Hmm, schau in den ersten Korb. Da hat Papa angefangen, und trotzdem sind es 5 Äpfel.",
    tr: "Hmm, ilk sepete bak. Orada baba başladı, yine de 5 elma var.",
  }, // NEW
  papaFirst: { de: "Zuerst Papa", tr: "Önce baba" }, // NEW
  mamaFirst: { de: "Zuerst Mama", tr: "Önce anne" }, // NEW
  waitPapa: { de: "Zuerst gibt Papa.", tr: "Önce baba veriyor." }, // NEW
  waitMama: { de: "Zuerst gibt Mama.", tr: "Önce anne veriyor." }, // NEW
  countHint: { de: "Klick auf einen Korb, dann zählen wir.", tr: "Bir sepete tıkla, birlikte sayalım." }, // NEW
  idea: {
    de: "Beim Zusammenzählen darfst du die Zahlen vertauschen. Das Ergebnis bleibt gleich.",
    tr: "Toplarken sayıların yerini değiştirebilirsin. Sonuç aynı kalır.",
  }, // NEW
  useful: {
    de: "Das ist praktisch: Bei 2 plus 9 fängst du mit der 9 an und zählst nur noch 2 weiter.",
    tr: "Bu çok işe yarar: 2 artı 9 için 9'dan başla, sadece 2 tane daha say.",
  }, // NEW
  apple: { de: "Apfel", tr: "Elma" }, // NEW
  basket: (n: number): Bi => ({ de: `Korb mit ${n} ${one(n, "Apfel", "Äpfeln")}`, tr: `${n} elmalı sepet` }), // NEW
  emptyBasket: { de: "Leerer Korb", tr: "Boş sepet" }, // NEW

  // Practice
  pScene: (a: number, b: number): Bi => ({
    de: `Jetzt du! Papa gibt dir ${a} Äpfel, Mama gibt dir ${b}. Links gibt Papa zuerst, rechts Mama.`,
    tr: `Şimdi sen! Baba sana ${a} elma veriyor, anne ${b} elma. Solda önce baba veriyor, sağda önce anne.`,
  }), // NEW
  pQuestion: {
    de: "Was meinst du: Sind in beiden Körben gleich viele Äpfel?",
    tr: "Ne dersin: İki sepette de aynı sayıda elma var mı?",
  }, // NEW
  pDoubt: {
    de: "Hmm, mit so grossen Zahlen ist es bestimmt anders. Oder?",
    tr: "Hmm, bu kadar büyük sayılarda kesin farklıdır. Değil mi?", // neg-ok: KI-tty's doubt she must judge
  }, // NEW
  pRight: (a: number, b: number): Bi => ({
    de: `Genau! ${a} plus ${b} gibt ${a + b}. ${b} plus ${a} gibt auch ${a + b}.`,
    tr: `Bildin! ${a} artı ${b}, ${a + b} eder. ${b} artı ${a} ${trToo(a)} ${a + b} eder.`,
  }), // NEW
  pDoubtFixed: {
    de: "Du hast recht, ich habe mich vertan! Auch bei grossen Zahlen darfst du die Reihenfolge ändern: Es kommt gleich viel heraus.",
    tr: "Haklısın, yanılmışım! Büyük sayılarda da sırayı değiştirebilirsin: Sonuç aynı kalır.",
  }, // NEW
  pGentle: (a: number, b: number): Bi => ({
    de: `Hmm, schau in die Körbe. In beiden liegt ein Sack mit ${a} Äpfeln von Papa und einer mit ${b} von Mama.`,
    tr: `Hmm, sepetlere bak. İkisinde de babanın ${a} elmalık torbası ve annenin ${b} elmalık torbası var.`,
  }), // NEW
  papaBag: (n: number): Bi => ({ de: `Papas Sack mit ${n} Äpfeln`, tr: `Babanın ${n} elmalık torbası` }), // NEW
  mamaBag: (n: number): Bi => ({ de: `Mamas Sack mit ${n} Äpfeln`, tr: `Annenin ${n} elmalık torbası` }), // NEW

  // More worked examples of the same idea
  nextExample: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  toExamples: { de: "Zu den Beispielen", tr: "Örneklere dön" }, // NEW
  backToIdea: { de: "Zurück zur Idee", tr: "Fikre geri dön" }, // NEW
  prevExample: { de: "Voriges Beispiel", tr: "Önceki örnek" }, // NEW
  dedeFirst: { de: "Zuerst Opa", tr: "Önce dede" }, // NEW
  babaanneFirst: { de: "Zuerst Oma", tr: "Önce babaanne" }, // NEW
  turn: {
    papa: { de: "Jetzt gibt Papa.", tr: "Şimdi baba veriyor." },
    mama: { de: "Jetzt gibt Mama.", tr: "Şimdi anne veriyor." },
    dede: { de: "Jetzt gibt Opa.", tr: "Şimdi dede veriyor." },
    babaanne: { de: "Jetzt gibt Oma.", tr: "Şimdi babaanne veriyor." },
  }, // NEW
  exQuestion: {
    de: "Zähl nach: Sind es beide Male gleich viele? Gleich oder anders?",
    tr: "Say bakalım: İkisinde de aynı sayıda mı var? Aynı mı, farklı mı?",
  }, // NEW
  exGentle: { de: "Hmm, lass uns beide zusammen zählen.", tr: "Hmm, hadi ikisini de birlikte sayalım." }, // NEW
  sameIdea: {
    de: "Das ist wieder die gleiche Idee: Du darfst die Reihenfolge ändern, es kommt gleich viel heraus.",
    tr: "Yine aynı fikir: Sırayı değiştirebilirsin, sonuç aynı kalır.",
  }, // NEW

  // Example: walnuts from Dede and Babaanne
  nScene1: {
    de: "Opa bringt dir 4 Nüsse. Dann bringt dir Oma 2 Nüsse.",
    tr: "Dede sana 4 ceviz getiriyor. Sonra babaanne sana 2 ceviz getiriyor.",
  }, // NEW
  nScene2: {
    de: "Und jetzt andersherum: Zuerst bringt Oma 2 Nüsse, dann Opa 4.",
    tr: "Şimdi tersini yapalım: Önce babaanne 2 ceviz getiriyor, sonra dede 4 ceviz.",
  }, // NEW
  nDo: { de: "Leg die Nüsse in die Schüssel.", tr: "Cevizleri kâseye koy." }, // NEW
  nRight: {
    de: "Genau! 4 plus 2 gibt 6. 2 plus 4 gibt auch 6.",
    tr: "Bildin! 4 artı 2, 6 eder. 2 artı 4 de 6 eder.",
  }, // NEW
  nut: { de: "Nuss", tr: "Ceviz" }, // NEW
  bowl: (n: number): Bi =>
    n === 0
      ? { de: "Leere Schüssel", tr: "Boş kâse" }
      : { de: n === 1 ? "Schüssel mit 1 Nuss" : `Schüssel mit ${n} Nüssen`, tr: `${n} cevizli kâse` }, // NEW

  // Example: strawberries from Papa, Mama and Dede
  sScene1: {
    de: "Papa bringt 2 Erdbeeren, Mama bringt 3 und Opa bringt 4.",
    tr: "Baba 2 çilek getiriyor, anne 3 çilek, dede 4 çilek.",
  }, // NEW
  sScene2: {
    de: "Und jetzt in einer anderen Reihenfolge: zuerst Opa, dann Papa, dann Mama.",
    tr: "Şimdi başka bir sırayla: önce dede, sonra baba, sonra anne.",
  }, // NEW
  sDo: { de: "Leg die Erdbeeren auf den Teller.", tr: "Çilekleri tabağa koy." }, // NEW
  sRight: {
    de: "Genau! 2 plus 3 plus 4 gibt 9. 4 plus 2 plus 3 gibt auch 9.",
    tr: "Bildin! 2 artı 3 artı 4, 9 eder. 4 artı 2 artı 3 de 9 eder.",
  }, // NEW
  handful: {
    papa: (n: number): Bi => ({ de: `Papas ${n} Erdbeeren`, tr: `Babanın ${n} çileği` }),
    mama: (n: number): Bi => ({ de: `Mamas ${n} Erdbeeren`, tr: `Annenin ${n} çileği` }),
    dede: (n: number): Bi => ({ de: `Opas ${n} Erdbeeren`, tr: `Dedenin ${n} çileği` }),
    babaanne: (n: number): Bi => ({ de: `Omas ${n} Erdbeeren`, tr: `Babaannenin ${n} çileği` }),
  }, // NEW
  plate: (n: number): Bi =>
    n === 0 ? { de: "Leerer Teller", tr: "Boş tabak" } : { de: `Teller mit ${n} Erdbeeren`, tr: `${n} çilekli tabak` }, // NEW

  // What to do now: said by KI-tty, shown in the hint, said again on "Was soll ich tun?"
  helpIntro: {
    de: "Klick auf den grünen Knopf Los geht's. Dann fangen wir an.",
    tr: "Yeşil Hadi başlayalım düğmesine tıkla. Sonra başlıyoruz.",
  }, // NEW
  howA: {
    de: "Klick einen Apfel von Papa an. Dann springt er in den Korb. Du kannst ihn auch in den Korb ziehen.",
    tr: "Babanın bir elmasına tıkla. Elma sepete atlar. İstersen elmayı sepete sürükleyebilirsin de.",
  }, // NEW
  howB: { de: "Jetzt fängt Mama an. Klick einen Apfel von Mama an.", tr: "Şimdi anne başlıyor. Annenin bir elmasına tıkla." }, // NEW
  turnDo: {
    papa: { de: "Jetzt gibt Papa. Klick auf Papas Äpfel.", tr: "Şimdi baba veriyor. Babanın elmalarına tıkla." },
    mama: { de: "Jetzt gibt Mama. Klick auf Mamas Äpfel.", tr: "Şimdi anne veriyor. Annenin elmalarına tıkla." },
  }, // NEW
  hintDo: {
    papa: { de: "Leg Papas Äpfel in den Korb.", tr: "Babanın elmalarını sepete koy." },
    mama: { de: "Leg Mamas Äpfel in den Korb.", tr: "Annenin elmalarını sepete koy." },
  }, // NEW
  helpDo: {
    papa: {
      de: "Siehst du die Äpfel neben Papa? Klick einen an, dann springt er in den Korb. Oder zieh ihn mit dem Finger hinein. Die blassen Äpfel kommen später dran.",
      tr: "Babanın yanındaki elmaları görüyor musun? Birine tıkla, sepete atlar. Ya da parmağınla sepete sürükle. Soluk elmaların sırası sonra gelecek.",
    },
    mama: {
      de: "Siehst du die Äpfel neben Mama? Klick einen an, dann springt er in den Korb. Oder zieh ihn mit dem Finger hinein. Die blassen Äpfel kommen später dran.",
      tr: "Annenin yanındaki elmaları görüyor musun? Birine tıkla, sepete atlar. Ya da parmağınla sepete sürükle. Soluk elmaların sırası sonra gelecek.",
    },
  }, // NEW
  helpDecide: {
    de: "Du entscheidest. Willst du zählen? Dann klick auf einen Korb. Danach klick auf Gleich oder auf Anders.",
    tr: "Sen karar ver. Saymak ister misin? O zaman bir sepete tıkla. Sonra Aynı ya da Farklı düğmesine tıkla.",
  }, // NEW
  askAgain: { de: "Und jetzt? Gleich oder anders?", tr: "Peki şimdi? Aynı mı, farklı mı?" }, // NEW
  helpWhy: {
    de: "Lies die Karten. Welcher Grund passt? Klick auf eine Karte. Du entscheidest.",
    tr: "Kartları oku. Hangi sebep doğru? Bir karta tıkla. Sen karar ver.",
  }, // NEW
  whyAgain: { de: "Wähl noch einmal einen Grund.", tr: "Tekrar bir sebep seç." }, // NEW
  ideaNext: {
    de: "Willst du noch ein Beispiel? Oder willst du üben? Klick auf einen Knopf.",
    tr: "Bir örnek daha ister misin? Yoksa alıştırma mı yapmak istersin? Bir düğmeye tıkla.",
  }, // NEW
  ideaHint: { de: "Noch ein Beispiel oder üben? Du wählst.", tr: "Bir örnek daha mı, alıştırma mı? Sen seç." }, // NEW
  helpIdea: {
    de: "Klick auf Noch ein Beispiel, dann zeige ich dir mehr. Oder klick auf Jetzt üben. Du wählst.",
    tr: "Bir örnek daha düğmesine tıkla, sana daha fazlasını göstereyim. Ya da Şimdi dene düğmesine tıkla. Sen seç.",
  }, // NEW

  // What to do now in the examples
  nHow1: {
    de: "Klick eine Nuss von Opa an. Dann springt sie in die Schüssel. Du kannst sie auch hineinziehen.",
    tr: "Dedenin bir cevizine tıkla. Ceviz kâseye atlar. İstersen kâseye sürükleyebilirsin de.",
  }, // NEW
  nHow2: { de: "Jetzt fängt Oma an. Klick eine Nuss von Oma an.", tr: "Şimdi babaanne başlıyor. Babaannenin bir cevizine tıkla." }, // NEW
  nTurn: {
    dede: { de: "Jetzt gibt Opa. Klick auf Opas Nüsse.", tr: "Şimdi dede veriyor. Dedenin cevizlerine tıkla." },
    babaanne: { de: "Jetzt gibt Oma. Klick auf Omas Nüsse.", tr: "Şimdi babaanne veriyor. Babaannenin cevizlerine tıkla." },
  }, // NEW
  nHint: {
    dede: { de: "Leg Opas Nüsse in die Schüssel.", tr: "Dedenin cevizlerini kâseye koy." },
    babaanne: { de: "Leg Omas Nüsse in die Schüssel.", tr: "Babaannenin cevizlerini kâseye koy." },
  }, // NEW
  nHelp: {
    dede: {
      de: "Siehst du die Nüsse neben Opa? Klick eine an, dann springt sie in die Schüssel. Oder zieh sie hinein. Die blassen Nüsse kommen später dran.",
      tr: "Dedenin yanındaki cevizleri görüyor musun? Birine tıkla, kâseye atlar. Ya da kâseye sürükle. Soluk cevizlerin sırası sonra gelecek.",
    },
    babaanne: {
      de: "Siehst du die Nüsse neben Oma? Klick eine an, dann springt sie in die Schüssel. Oder zieh sie hinein. Die blassen Nüsse kommen später dran.",
      tr: "Babaannenin yanındaki cevizleri görüyor musun? Birine tıkla, kâseye atlar. Ya da kâseye sürükle. Soluk cevizlerin sırası sonra gelecek.",
    },
  }, // NEW
  nCount: { de: "Klick auf eine Schüssel, dann zählen wir.", tr: "Bir kâseye tıkla, birlikte sayalım." }, // NEW
  nDecideHelp: {
    de: "Du entscheidest. Willst du zählen? Dann klick auf eine Schüssel. Danach klick auf Gleich oder auf Anders.",
    tr: "Sen karar ver. Saymak ister misin? O zaman bir kâseye tıkla. Sonra Aynı ya da Farklı düğmesine tıkla.",
  }, // NEW
  sHow1: {
    de: "Klick auf Papas Erdbeeren. Dann springen sie auf den Teller. Du kannst sie auch hinziehen.",
    tr: "Babanın çileklerine tıkla. Çilekler tabağa atlar. İstersen tabağa sürükleyebilirsin de.",
  }, // NEW
  sHow2: { de: "Jetzt fängt Opa an. Klick auf Opas Erdbeeren.", tr: "Şimdi dede başlıyor. Dedenin çileklerine tıkla." }, // NEW
  sTurn: {
    papa: { de: "Jetzt gibt Papa. Klick auf Papas Erdbeeren.", tr: "Şimdi baba veriyor. Babanın çileklerine tıkla." },
    mama: { de: "Jetzt gibt Mama. Klick auf Mamas Erdbeeren.", tr: "Şimdi anne veriyor. Annenin çileklerine tıkla." },
    dede: { de: "Jetzt gibt Opa. Klick auf Opas Erdbeeren.", tr: "Şimdi dede veriyor. Dedenin çileklerine tıkla." },
  }, // NEW
  sHint: {
    papa: { de: "Leg Papas Erdbeeren auf den Teller.", tr: "Babanın çileklerini tabağa koy." },
    mama: { de: "Leg Mamas Erdbeeren auf den Teller.", tr: "Annenin çileklerini tabağa koy." },
    dede: { de: "Leg Opas Erdbeeren auf den Teller.", tr: "Dedenin çileklerini tabağa koy." },
  }, // NEW
  sHelp: {
    papa: {
      de: "Siehst du Papas Erdbeeren? Klick sie an, dann springen sie auf den Teller. Oder zieh sie hin. Die blassen Erdbeeren kommen später dran.",
      tr: "Babanın çileklerini görüyor musun? Onlara tıkla, tabağa atlarlar. Ya da tabağa sürükle. Soluk çileklerin sırası sonra gelecek.",
    },
    mama: {
      de: "Siehst du Mamas Erdbeeren? Klick sie an, dann springen sie auf den Teller. Oder zieh sie hin. Die blassen Erdbeeren kommen später dran.",
      tr: "Annenin çileklerini görüyor musun? Onlara tıkla, tabağa atlarlar. Ya da tabağa sürükle. Soluk çileklerin sırası sonra gelecek.",
    },
    dede: {
      de: "Siehst du Opas Erdbeeren? Klick sie an, dann springen sie auf den Teller. Oder zieh sie hin. Die blassen Erdbeeren kommen später dran.",
      tr: "Dedenin çileklerini görüyor musun? Onlara tıkla, tabağa atlarlar. Ya da tabağa sürükle. Soluk çileklerin sırası sonra gelecek.",
    },
  }, // NEW
  sCount: { de: "Klick auf einen Teller, dann zählen wir.", tr: "Bir tabağa tıkla, birlikte sayalım." }, // NEW
  sDecideHelp: {
    de: "Du entscheidest. Willst du zählen? Dann klick auf einen Teller. Danach klick auf Gleich oder auf Anders.",
    tr: "Sen karar ver. Saymak ister misin? O zaman bir tabağa tıkla. Sonra Aynı ya da Farklı düğmesine tıkla.",
  }, // NEW
  exMore: {
    de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.",
    tr: "Bir örnek daha düğmesine tıkla. Ya da Şimdi dene düğmesine tıkla.",
  }, // NEW
  exLast: { de: "Jetzt bist du dran. Klick auf Jetzt üben.", tr: "Sıra sende. Şimdi dene düğmesine tıkla." }, // NEW
  helpExMore: {
    de: "Du wählst. Klick auf Noch ein Beispiel, dann zeige ich dir noch eins. Oder klick auf Jetzt üben.",
    tr: "Sen seç. Bir örnek daha düğmesine tıkla, sana bir tane daha göstereyim. Ya da Şimdi dene düğmesine tıkla.",
  }, // NEW
  helpExLast: {
    de: "Klick auf den grünen Knopf Jetzt üben. Dann bekommst du neue Zahlen zum Üben.",
    tr: "Yeşil Şimdi dene düğmesine tıkla. Sonra alıştırma için yeni sayılar gelir.",
  }, // NEW

  // What to do now in practice
  pHow: {
    de: "Klick zuerst links auf Papas Sack. Dann springt er in den Korb.",
    tr: "Önce soldaki babanın torbasına tıkla. Torba sepete atlar.",
  }, // NEW
  pNow: {
    leftmama: { de: "Jetzt klick links auf Mamas Sack.", tr: "Şimdi soldaki annenin torbasına tıkla." },
    rightmama: {
      de: "Jetzt der Korb rechts. Da gibt Mama zuerst. Klick rechts auf Mamas Sack.",
      tr: "Şimdi sıra sağdaki sepette. Orada önce anne veriyor. Sağdaki annenin torbasına tıkla.",
    },
    rightpapa: { de: "Jetzt klick rechts auf Papas Sack.", tr: "Şimdi sağdaki babanın torbasına tıkla." },
  }, // NEW
  pHint: {
    leftpapa: { de: "Leg links Papas Sack in den Korb.", tr: "Soldaki babanın torbasını sepete koy." },
    leftmama: { de: "Leg links Mamas Sack in den Korb.", tr: "Soldaki annenin torbasını sepete koy." },
    rightmama: { de: "Leg rechts Mamas Sack in den Korb.", tr: "Sağdaki annenin torbasını sepete koy." },
    rightpapa: { de: "Leg rechts Papas Sack in den Korb.", tr: "Sağdaki babanın torbasını sepete koy." },
  }, // NEW
  pHelp: {
    de: "Klick auf den hellen Sack, dann springt er in den Korb darunter. Oder zieh ihn hinein. Die blassen Säcke kommen später dran.",
    tr: "Parlak torbaya tıkla, altındaki sepete atlar. Ya da sepete sürükle. Soluk torbaların sırası sonra gelecek.",
  }, // NEW
  pDecideHint: { de: "Gleich oder anders? Du entscheidest.", tr: "Aynı mı, farklı mı? Sen karar ver." }, // NEW
  pDecideHelp: {
    de: "Schau in die zwei Körbe. Sind es gleich viele Äpfel? Klick auf Gleich oder auf Anders. Du entscheidest.",
    tr: "İki sepete bak. Aynı sayıda elma var mı? Aynı ya da Farklı düğmesine tıkla. Sen karar ver.",
  }, // NEW
  pNext: {
    de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler, dann werden die Zahlen grösser.",
    tr: "Bir tur daha ister misin? Bir daha düğmesine tıkla. Ya da Daha zor düğmesine tıkla, sayılar büyür.",
  }, // NEW
  pNextHint: { de: "Nochmal oder Steiler? Du wählst.", tr: "Bir daha mı, daha zor mu? Sen seç." }, // NEW
};
