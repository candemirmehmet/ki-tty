// Story 1, apples from Papa and Mama. Lines without a mark come from prototype/src/text.ts (reviewed
// module text); NEW lines are drafts without a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";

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
    de: "Schnurr! Genau! 2 plus 3 gibt 5. 3 plus 2 gibt auch 5. Beim Zusammenzählen spielt die Reihenfolge keine Rolle.",
    tr: "Mır mır! Bildin! 2 artı 3, 5 eder. 3 artı 2 de 5 eder. Toplarken sıra önemli değil.",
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
  basket: (n: number): Bi => ({ de: `Korb mit ${n} Äpfeln`, tr: `${n} elmalı sepet` }), // NEW
  emptyBasket: { de: "Leerer Korb", tr: "Boş sepet" }, // NEW

  // Practice
  pScene: (a: number, b: number): Bi => ({
    de: `Jetzt du! Papa gibt dir ${a} Äpfel, Mama gibt dir ${b}. Links gibt Papa zuerst, rechts Mama.`,
    tr: `Şimdi sen! Baba sana ${a} elma veriyor, anne ${b} elma. Solda önce baba veriyor, sağda önce anne.`,
  }), // NEW
  pDo: { de: "Leg die Säcke in die Körbe.", tr: "Torbaları sepetlere koy." }, // NEW
  pQuestion: {
    de: "Was meinst du: Sind in beiden Körben gleich viele Äpfel?",
    tr: "Ne dersin: İki sepette de aynı sayıda elma var mı?",
  }, // NEW
  pDoubt: {
    de: "Hmm, mit so grossen Zahlen ist es bestimmt anders. Oder?",
    tr: "Hmm, bu kadar büyük sayılarla kesin farklıdır. Değil mi?",
  }, // NEW
  pRight: (a: number, b: number): Bi => ({
    de: `Genau! ${a} plus ${b} gibt ${a + b}. ${b} plus ${a} gibt auch ${a + b}.`,
    tr: `Bildin! ${a} artı ${b}, ${a + b} eder. ${b} artı ${a} da ${a + b} eder.`,
  }), // NEW
  pDoubtFixed: {
    de: "Du hast recht, ich habe mich vertan! Auch bei grossen Zahlen spielt die Reihenfolge keine Rolle.",
    tr: "Haklısın, yanılmışım! Büyük sayılarda da sıra önemli değil.",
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
  toPractice: { de: "Jetzt üben", tr: "Şimdi alıştırma yapalım" }, // NEW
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
    de: "Das ist wieder die gleiche Idee: Die Reihenfolge spielt keine Rolle.",
    tr: "Yine aynı fikir: Sıra önemli değil.",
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
  nDo: { de: "Leg die Nüsse in die Schüssel.", tr: "Cevizleri kaseye koy." }, // NEW
  nRight: {
    de: "Genau! 4 plus 2 gibt 6. 2 plus 4 gibt auch 6.",
    tr: "Bildin! 4 artı 2, 6 eder. 2 artı 4 de 6 eder.",
  }, // NEW
  nut: { de: "Nuss", tr: "Ceviz" }, // NEW
  bowl: (n: number): Bi =>
    n === 0
      ? { de: "Leere Schüssel", tr: "Boş kase" }
      : { de: n === 1 ? "Schüssel mit 1 Nuss" : `Schüssel mit ${n} Nüssen`, tr: `${n} cevizli kase` }, // NEW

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
};
