// Story: giving apples to Dede, 5 - 2 against 2 - 5. Lines without a mark come from the reviewed
// module text (docs/content/v1-threads.md 3.1, prototype/src/text.ts); NEW lines are drafts without
// a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";
import { count, one } from "../../kit/numbers.ts";

export const T = {
  title: { de: "Darf man beim Wegnehmen tauschen?", tr: "Çıkarırken yer değiştirebilir miyiz?" }, // NEW
  intro: {
    de: "Miau! Was passiert, wenn du Äpfel weggibst? Komm, wir finden es heraus!",
    tr: "Miyav! Elmalarını verirsen ne olur? Gel, birlikte bulalım!",
  }, // NEW
  sceneA: {
    de: "Opa backt einen Apfelkuchen. Du hast 5 Äpfel in deinem Korb. Opa braucht 2. Zieh 2 Äpfel in Opas Korb. Oder klick einfach auf einen Apfel.",
    tr: "Dede elmalı kek yapıyor. Sepetinde 5 elma var. Dedenin 2 elmaya ihtiyacı var. 2 elmayı dedenin sepetine sürükle. Ya da bir elmaya tıkla.",
  }, // NEW
  doA: { de: "Zieh 2 Äpfel in Opas Korb.", tr: "2 elmayı dedenin sepetine sürükle." }, // NEW
  helpStart: { de: "Klick auf den Knopf «Los geht's!». Dann fangen wir an.", tr: "«Hadi başlayalım!» düğmesine tıkla. Sonra başlıyoruz." }, // NEW
  helpA: {
    de: "Siehst du die Äpfel in deinem Korb? Nimm einen und zieh ihn rüber in Opas Korb. Oder klick einfach auf einen Apfel. Opa braucht 2.",
    tr: "Sepetindeki elmaları görüyor musun? Birini al ve dedenin sepetine sürükle. Ya da bir elmaya tıkla. Dedeye 2 elma lazım.",
  }, // NEW
  pressNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpNext: { de: "Super gemacht! Klick jetzt auf den Knopf Weiter. Dann geht es weiter.", tr: "Çok güzel! Şimdi Devam düğmesine tıkla. Sonra devam ediyoruz." }, // NEW
  helpWait: { de: "Schau zu, ich zeige es dir. Gleich bist du dran.", tr: "İzle, sana göstereyim. Birazdan sıra sende." }, // NEW
  leftA: {
    de: "Danke! Schau in deinen Korb: Es bleiben 3 Äpfel. 5 minus 2 gibt 3.",
    tr: "Teşekkürler! Sepetine bak: 3 elma kaldı. 5 eksi 2, 3 eder.",
  }, // NEW
  enough: { de: "Opa hat schon genug, danke!", tr: "Dedeye bu kadar yeter, teşekkürler!" }, // NEW
  sceneB: {
    de: "Jetzt andersherum. Du hast 2 Äpfel. Opa braucht 5. Kannst du ihm 5 geben? Zieh deine Äpfel in Opas Korb.",
    tr: "Şimdi tersini yapalım. 2 elman var. Dedenin 5 elmaya ihtiyacı var. Ona 5 elma verebilir misin? Elmalarını dedenin sepetine sürükle.",
  }, // NEW
  doB: { de: "Zieh deine Äpfel in Opas Korb.", tr: "Elmalarını dedenin sepetine sürükle." }, // NEW
  helpB: {
    de: "Gib Opa alle Äpfel aus deinem Korb. Zieh sie rüber in seinen Korb. Oder klick einfach auf einen Apfel.",
    tr: "Sepetindeki bütün elmaları dedeye ver. Onları dedenin sepetine sürükle. Ya da bir elmaya tıkla.",
  }, // NEW
  emptyB: {
    de: "Oh! Dein Korb ist leer. Aber Opa braucht noch 3. Schau zu, ich zeige es dir: Ich gebe Opa den leeren Platz.",
    tr: "Aa! Sepetin boş. Ama dedenin hâlâ 3 elmaya ihtiyacı var. İzle, sana göstereyim: Boş yeri dedeye veriyorum.",
  }, // NEW
  nowYouGhost: { de: "Jetzt du! Zieh den leeren Platz zu Opa. Oder klick darauf.", tr: "Şimdi sen! Boş yeri dedeye sürükle. Ya da ona tıkla." }, // NEW
  doGhost: { de: "Zieh den leeren Platz zu Opa.", tr: "Boş yeri dedeye sürükle." }, // NEW
  helpGhost: {
    de: "Der helle, leere Apfel heisst: Hier fehlt ein Apfel. Zieh ihn zu Opa. Jedes Mal fehlt ein Apfel mehr.",
    tr: "Soluk, boş elma şu demek: Burada bir elma eksik. Onu dedeye sürükle. Her seferinde bir elma daha eksik olur.",
  }, // NEW
  holeOne: { de: "Der Korb ist leer! Ein Apfel fehlt.", tr: "Sepet boş! Bir elma eksik." }, // NEW
  holeTwo: { de: "Wieder leer! Jetzt fehlen 2.", tr: "Yine boş! Şimdi 2 eksik." }, // NEW
  emptyDone: {
    de: "Dir fehlen 3 Äpfel. Schau aufs Thermometer: 3 unter null. 2 minus 5 gibt 3 unter null.",
    tr: "3 elman eksik. Termometreye bak: sıfırın 3 altı. 2 eksi 5, sıfırın 3 altı eder.",
  }, // NEW
  claim: {
    de: "Miau! Ich habe etwas herausgefunden! Beim Zusammenzählen ist die Reihenfolge egal. Also ist 5 minus 2 das Gleiche wie 2 minus 5. Stimmt doch, oder?",
    tr: "Miyav! Bir şey keşfettim! Toplarken sıra önemli değil. O zaman 5 eksi 2, 2 eksi 5 ile aynı. Değil mi?", // neg-ok: KI-tty's wrong claim she must judge
  }, // NEW (prototype story 7 with these numbers)
  question: {
    de: "Hat KI-tty recht? Ist 5 minus 2 gleich wie 2 minus 5? Gleich oder anders?",
    tr: "KI-tty haklı mı? 5 eksi 2, 2 eksi 5 ile aynı mı? Aynı mı, farklı mı?",
  }, // NEW (prototype story 7 with these numbers)
  countHint: {
    de: "Klick auf die Äpfel oder die Löcher, dann zählen wir.",
    tr: "Elmalara ya da deliklere tıkla, birlikte sayalım.",
  }, // NEW
  helpClaim: {
    de: "Links ist 5 minus 2, rechts ist 2 minus 5. Klick auf die Äpfel oder die Löcher, dann zählen wir. Dann wählst du: gleich oder anders.",
    tr: "Solda 5 eksi 2, sağda 2 eksi 5 var. Elmalara ya da deliklere tıkla, birlikte sayalım. Sonra sen seç: aynı mı, farklı mı?",
  }, // NEW
  helpWhy: {
    de: "Lies die drei Karten. Welcher Grund stimmt? Du wählst: Klick auf eine Karte.",
    tr: "Üç kartı oku. Hangi sebep doğru? Sen seç: Bir karta tıkla.",
  }, // NEW
  helpChoose: {
    de: "Willst du noch ein Beispiel sehen? Oder willst du selber üben? Du wählst: Klick auf einen Knopf.",
    tr: "Bir örnek daha görmek ister misin? Yoksa kendin mi denemek istersin? Sen seç: Bir düğmeye tıkla.",
  }, // NEW
  chooseHint: { de: "Klick auf «Noch ein Beispiel» oder auf «Jetzt üben».", tr: "«Bir örnek daha» ya da «Şimdi dene» düğmesine tıkla." }, // NEW
  whyHint: { de: "Lies die Karten und klick auf eine.", tr: "Kartları oku ve birine tıkla." }, // NEW
  gentleSame: {
    de: "Juhu, du denkst wie ich! Aber warte. Lass uns zählen. Links liegen noch 3 Äpfel im Korb. Und rechts? Da ist der Korb leer, und 3 Äpfel fehlen!",
    tr: "Yaşasın, sen de benim gibi düşünüyorsun! Ama dur. Hadi sayalım. Solda sepette hâlâ 3 elma var. Ya sağda? Orada sepet boş ve 3 elma eksik!",
  }, // NEW
  whyA: {
    de: "Bei 5 minus 2 bleiben 3 Äpfel übrig. Bei 2 minus 5 fehlen 3 Äpfel.",
    tr: "5 eksi 2'de 3 elma kalıyor. 2 eksi 5'te 3 elma eksik kalıyor.",
  }, // NEW
  whyB: { de: "Tauschen ändert nie etwas. Das war doch bei den Äpfeln so.", tr: "Yer değiştirmek hiçbir şeyi değiştirmez. Elmalarda öyleydi." }, // neg-ok: wrong reason card she must judge
  whyC: { de: "2 minus 5 gibt einfach null. Leer ist leer.", tr: "2 eksi 5 sıfır eder, o kadar. Boş boştur." }, // NEW
  gentleB: {
    de: "Hmm, schau in beide Körbe. Links liegen noch 3 Äpfel. Rechts ist der Korb leer, und Opa wartet noch auf 3.",
    tr: "Hmm, iki sepete de bak. Solda hâlâ 3 elma var. Sağdaki sepet boş ve dede hâlâ 3 elma bekliyor.",
  }, // NEW
  gentleC: {
    de: "Hmm, ist Opa schon zufrieden? Er braucht noch 3 Äpfel. Zähl mit mir die Löcher: Das ist weniger als leer, nämlich 3 unter null.",
    tr: "Hmm, dede memnun mu? Hâlâ 3 elmaya ihtiyacı var. Benimle delikleri say: Bu boştan da az, sıfırın 3 altı.",
  }, // NEW
  right: {
    de: "Oh! Da habe ich mich vertan. Danke, dass du mir hilfst! 5 minus 2 gibt 3. Aber 2 minus 5 gibt 3 unter null.",
    tr: "Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler! 5 eksi 2, 3 eder. Ama 2 eksi 5, sıfırın 3 altı eder.",
  }, // NEW
  idea: {
    de: "Beim Wegnehmen spielt die Reihenfolge eine Rolle: 5 minus 2 und 2 minus 5 geben etwas anderes.",
    tr: "Çıkarırken sıra önemli: 5 eksi 2 ile 2 eksi 5 farklı sonuç verir.",
  }, // NEW
  useful: {
    de: "Das hilft dir beim Geld und beim Wetter: Hast du 2 Franken und willst 5 ausgeben, fehlen dir 3. Und sind es 2 Grad, und es wird 5 Grad kälter, dann sind es 3 Grad unter null.",
    tr: "Bu, para ve hava konusunda işine yarar: 2 frankın varsa ve 5 frank harcamak istersen, 3 frankın eksik kalır. Hava 2 dereceyse ve 5 derece soğursa, sıfırın 3 altına iner.",
  }, // NEW

  // Labels
  apple: { de: "Apfel", tr: "Elma" }, // NEW
  yourBasket: { de: "Dein Korb", tr: "Senin sepetin" }, // NEW
  dedeBasket: { de: "Opas Korb", tr: "Dedenin sepeti" }, // NEW
  dedeNeeds: (n: number): Bi => ({ de: `Opa braucht ${n}`, tr: `Dedeye ${n} lazım` }), // NEW
  ghost: { de: "Leerer Platz, hier fehlt ein Apfel", tr: "Boş yer, burada bir elma eksik" }, // NEW
  missing: { de: "Was fehlt:", tr: "Eksik olanlar:" }, // NEW
  thermo: { de: "Deine Äpfel", tr: "Elmaların" }, // NEW
  value: (v: number): Bi => (v >= 0 ? { de: `${v}`, tr: `${v}` } : { de: `${-v} unter null`, tr: `sıfırın ${-v} altı` }), // NEW
  countApples: { de: "Äpfel im Korb zählen", tr: "Sepetteki elmaları say" }, // NEW
  countHoles: { de: "Löcher zählen", tr: "Delikleri say" }, // NEW

  // Practice
  pScene: (a: number, b: number): Bi => ({
    de: `Jetzt du! Links hast du ${a} Äpfel, und Opa braucht ${b}. Rechts ist es andersherum: Du hast ${b} Äpfel, und Opa braucht ${a}.`,
    tr: `Şimdi sen! Solda ${a} elman var, dedenin ${b} elmaya ihtiyacı var. Sağda tam tersi: ${b} elman var, dedenin ${a} elmaya ihtiyacı var.`,
  }), // NEW
  pDoLeft: { de: "Zieh zuerst links die Äpfel im gelben Rahmen in Opas Korb.", tr: "Önce solda, sarı çerçevedeki elmaları dedenin sepetine sürükle." }, // NEW
  pDoRight: { de: "Jetzt rechts: Zieh deine Äpfel im gelben Rahmen zu Opa.", tr: "Şimdi sağda: Sarı çerçevedeki elmalarını dedeye sürükle." }, // NEW
  helpPLeft: {
    de: "Links hast du mehr Äpfel, als Opa braucht. Die Äpfel im gelben Rahmen sind für Opa. Zieh sie zusammen in seinen Korb, oder klick darauf.",
    tr: "Solda dedeye lazım olandan fazla elman var. Sarı çerçevedeki elmalar dede için. Onları birlikte dedenin sepetine sürükle ya da onlara tıkla.",
  }, // NEW
  helpPRight: {
    de: "Rechts hast du weniger Äpfel, als Opa braucht. Gib ihm trotzdem alle: Zieh die Äpfel im gelben Rahmen zu Opa, oder klick darauf.",
    tr: "Sağda dedeye lazım olandan az elman var. Yine de hepsini ver: Sarı çerçevedeki elmaları dedeye sürükle ya da onlara tıkla.",
  }, // NEW
  pChoose: { de: "Klick auf die Antwort, die du meinst.", tr: "Doğru bulduğun cevaba tıkla." }, // NEW
  pDoMore: { de: "Klick auf «Nochmal» oder auf «Steiler».", tr: "«Bir daha» ya da «Daha zor» düğmesine tıkla." }, // NEW
  helpAsk: {
    de: "Wie viele Äpfel fehlen Opa? Lies die Karten. Du wählst: Klick auf die Antwort, die du meinst.",
    tr: "Dedenin kaç elması eksik? Kartları oku. Sen seç: Doğru bulduğun cevaba tıkla.",
  }, // NEW
  helpPDone: {
    de: "Super! Willst du neue Zahlen? Klick auf «Nochmal». Oder probier «Steiler».",
    tr: "Harika! Yeni sayılar ister misin? «Bir daha» düğmesine tıkla. Ya da «Daha zor»u dene.",
  }, // NEW
  pHave: (a: number, b: number): Bi => ({ de: `Du hast ${a}. Opa braucht ${b}.`, tr: `${a} elman var. Dedeye ${b} lazım.` }), // NEW
  pGive: (n: number): Bi => ({ de: `${n} Äpfel für Opa`, tr: `Dede için ${n} elma` }), // NEW
  pGiveAll: (n: number): Bi => ({ de: `Alle deine ${n} Äpfel für Opa`, tr: `Dede için bütün ${n} elman` }), // NEW
  pEmpty: { de: "Oh, leer! Und Opa wartet noch.", tr: "Aa, boş! Dede hâlâ bekliyor." }, // NEW
  pQuestion: { de: "Was meinst du: Wie viele Äpfel fehlen Opa rechts?", tr: "Ne dersin: Sağda dedenin kaç elması eksik?" }, // NEW
  pDoubt: (d: number): Bi => ({
    de: `Hmm, bei so grossen Zahlen ist es bestimmt gleich: Rechts bleiben auch ${d} Äpfel übrig. Oder?`,
    tr: `Hmm, bu kadar büyük sayılarda kesin aynıdır: Sağda da ${d} elma kalır. Değil mi?`, // neg-ok: KI-tty's doubt she must judge
  }), // NEW
  pOptD: (d: number): Bi => ({ de: `Es fehlen ${d} Äpfel.`, tr: `${d} elma eksik.` }), // num-ok: d is at least 2
  pOptZero: { de: "Keiner fehlt. Der Korb ist einfach leer.", tr: "Hiç eksik yok. Sepet boş, o kadar." }, // neg-ok: wrong answer card she must judge
  pOptA: (a: number): Bi => ({ de: `Es fehlen ${a} Äpfel, so viele braucht Opa.`, tr: `${a} elma eksik, dedeye o kadar lazım.` }), // num-ok: a is at least 4
  pOptSame: (d: number): Bi => ({ de: `Rechts bleiben auch ${d} Äpfel übrig, wie links.`, tr: `Sağda da soldaki gibi ${d} elma kalır.` }), // NEW
  pRight: (a: number, b: number): Bi => ({
    de: `Genau! ${a} minus ${b} gibt ${a - b}. Aber ${b} minus ${a} gibt ${a - b} unter null.`,
    tr: `Bildin! ${a} eksi ${b}, ${a - b} eder. Ama ${b} eksi ${a}, sıfırın ${a - b} altı eder.`,
  }), // NEW
  pDoubtFixed: {
    de: "Du hast recht, ich habe mich vertan! Auch bei grossen Zahlen spielt beim Wegnehmen die Reihenfolge eine Rolle.",
    tr: "Haklısın, yanılmışım! Büyük sayılarda da çıkarırken sıra önemli.",
  }, // NEW
  pGentleZero: {
    de: "Hmm, ist Opa schon zufrieden? Schau unter den Tisch und zähl mit mir die Löcher.",
    tr: "Hmm, dede memnun mu? Masanın altına bak, delikleri benimle say.",
  }, // NEW
  pGentleA: (b: number): Bi => ({
    de: `Hmm, ${b} Äpfel hat Opa schon bekommen. Die Löcher zeigen, was noch fehlt. Zähl sie mit mir.`,
    tr: `Hmm, dede ${b} elmayı zaten aldı. Delikler eksik olanları gösteriyor. Onları benimle say.`,
  }), // NEW
  pGentleSame: {
    de: "Hmm, schau in den rechten Korb. Liegt da noch ein Apfel? Zählen wir lieber die Löcher.",
    tr: "Hmm, sağdaki sepete bak. Orada hâlâ elma var mı? Delikleri sayalım.",
  }, // NEW

  // Further worked examples: the same idea with other numbers and things.
  sameIdea: {
    de: "Das ist wieder die gleiche Idee: Beim Wegnehmen spielt die Reihenfolge eine Rolle.",
    tr: "Yine aynı fikir: Çıkarırken sıra önemli.",
  }, // NEW
  moreExample: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  seeExamples: { de: "Beispiele anschauen", tr: "Örneklere bak" }, // NEW
  exTen: {
    intro: { de: "Noch ein Beispiel! Du hast 10 Äpfel. Mama macht Apfelmus und braucht 3. Zieh 3 Äpfel in Mamas Schüssel.", tr: "Bir örnek daha! 10 elman var. Annen elma püresi yapıyor ve 3 elmaya ihtiyacı var. 3 elmayı annenin kâsesine sürükle." }, // NEW
    do: { de: "Zieh 3 Äpfel in Mamas Schüssel.", tr: "3 elmayı annenin kâsesine sürükle." }, // NEW
    help: {
      de: "Nimm einen Apfel aus deinem Korb und zieh ihn in Mamas Schüssel. Oder klick einfach darauf. Mama braucht 3.",
      tr: "Sepetinden bir elma al ve annenin kâsesine sürükle. Ya da ona tıkla. Annene 3 elma lazım.",
    }, // NEW
    helpB: {
      de: "Gib Mama alle Äpfel aus deinem Korb. Zieh sie in ihre Schüssel, oder klick auf einen Apfel.",
      tr: "Sepetindeki bütün elmaları annene ver. Onları kâsesine sürükle ya da bir elmaya tıkla.",
    }, // NEW
    helpGhost: {
      de: "Der helle, leere Apfel heisst: Hier fehlt ein Apfel. Zieh ihn zu Mama, oder klick darauf.",
      tr: "Soluk, boş elma şu demek: Burada bir elma eksik. Onu annene sürükle ya da ona tıkla.",
    }, // NEW
    left: { de: "Danke! In deinem Korb bleiben 7 Äpfel. 10 minus 3 gibt 7.", tr: "Teşekkürler! Sepetinde 7 elma kaldı. 10 eksi 3, 7 eder." }, // NEW
    swap: { de: "Und was wäre 3 minus 10? Jetzt hast du 3 Äpfel, und Mama braucht 10.", tr: "Peki 3 eksi 10 ne olur? Şimdi 3 elman var ve annenin 10 elmaya ihtiyacı var." }, // NEW
    doB: { de: "Zieh deine Äpfel in Mamas Schüssel.", tr: "Elmalarını annenin kâsesine sürükle." }, // NEW
    empty: { de: "Leer! Mama braucht noch 7. Zieh den leeren Platz zu Mama.", tr: "Boş! Annenin hâlâ 7 elmaya ihtiyacı var. Boş yeri annene sürükle." }, // NEW
    doGhost: { de: "Zieh den leeren Platz zu Mama.", tr: "Boş yeri annene sürükle." }, // NEW
    done: { de: "Es fehlen 7 Äpfel. 3 minus 10 gibt 7 unter null.", tr: "7 elma eksik. 3 eksi 10, sıfırın 7 altı eder." }, // NEW
    needs: (n: number): Bi => ({ de: `Mama braucht ${n}`, tr: `Annene ${n} lazım` }), // NEW
    spot: { de: "Mamas Schüssel", tr: "Annenin kâsesi" }, // NEW
    yours: { de: "Dein Korb", tr: "Senin sepetin" }, // NEW
    item: { de: "Apfel", tr: "Elma" }, // NEW
    ghost: { de: "Leerer Platz, hier fehlt ein Apfel", tr: "Boş yer, burada bir elma eksik" }, // NEW
    thermo: { de: "Deine Äpfel", tr: "Elmaların" }, // NEW
  },
  exGuetzli: {
    intro: { de: "Noch ein Beispiel! Auf deinem Teller liegen 6 Guetzli. Oma möchte 4 zum Tee. Zieh 4 Guetzli auf Omas Teller.", tr: "Bir örnek daha! Tabağında 6 kurabiye var. Babaanne çayının yanına 4 kurabiye istiyor. 4 kurabiyeyi babaannenin tabağına sürükle." }, // NEW
    do: { de: "Zieh 4 Guetzli auf Omas Teller.", tr: "4 kurabiyeyi babaannenin tabağına sürükle." }, // NEW
    help: {
      de: "Nimm ein Guetzli von deinem Teller und zieh es auf Omas Teller. Oder klick einfach darauf. Oma möchte 4.",
      tr: "Tabağından bir kurabiye al ve babaannenin tabağına sürükle. Ya da ona tıkla. Babaanne 4 kurabiye istiyor.",
    }, // NEW
    helpB: {
      de: "Gib Oma alle Guetzli von deinem Teller. Zieh sie auf ihren Teller, oder klick auf ein Guetzli.",
      tr: "Tabağındaki bütün kurabiyeleri babaanneye ver. Onları tabağına sürükle ya da bir kurabiyeye tıkla.",
    }, // NEW
    helpGhost: {
      de: "Das helle, leere Guetzli heisst: Hier fehlt ein Guetzli. Zieh es zu Oma, oder klick darauf.",
      tr: "Soluk, boş kurabiye şu demek: Burada bir kurabiye eksik. Onu babaanneye sürükle ya da ona tıkla.",
    }, // NEW
    left: { de: "Danke! Auf deinem Teller bleiben 2 Guetzli. 6 minus 4 gibt 2.", tr: "Teşekkürler! Tabağında 2 kurabiye kaldı. 6 eksi 4, 2 eder." }, // NEW
    swap: { de: "Und was wäre 4 minus 6? Jetzt hast du 4 Guetzli, und Oma möchte 6.", tr: "Peki 4 eksi 6 ne olur? Şimdi 4 kurabiyen var ve babaanne 6 kurabiye istiyor." }, // NEW
    doB: { de: "Zieh deine Guetzli auf Omas Teller.", tr: "Kurabiyelerini babaannenin tabağına sürükle." }, // NEW
    empty: { de: "Leer! Oma möchte noch 2. Zieh den leeren Platz zu Oma.", tr: "Boş! Babaanne hâlâ 2 kurabiye istiyor. Boş yeri babaanneye sürükle." }, // NEW
    doGhost: { de: "Zieh den leeren Platz zu Oma.", tr: "Boş yeri babaanneye sürükle." }, // NEW
    done: { de: "Es fehlen 2 Guetzli. 4 minus 6 gibt 2 unter null.", tr: "2 kurabiye eksik. 4 eksi 6, sıfırın 2 altı eder." }, // NEW
    needs: (n: number): Bi => ({ de: `Oma möchte ${n}`, tr: `Babaanne ${n} istiyor` }), // NEW
    spot: { de: "Omas Teller", tr: "Babaannenin tabağı" }, // NEW
    yours: { de: "Dein Teller", tr: "Senin tabağın" }, // NEW
    item: { de: "Guetzli", tr: "Kurabiye" }, // NEW
    ghost: { de: "Leerer Platz, hier fehlt ein Guetzli", tr: "Boş yer, burada bir kurabiye eksik" }, // NEW
    thermo: { de: "Deine Guetzli", tr: "Kurabiyelerin" }, // NEW
  },

  // Big numbers, the owner's 123 - 14: crates of a hundred, bags of ten, single apples. A bag is opened
  // to get enough single apples. All NEW (drafts).
  parts: partsBi,
  bIntroEx: (a: number, b: number, p: Bi): Bi => ({
    de: `Jetzt mit grossen Zahlen! Du hast ${a} Äpfel: ${p.de}. Opa braucht ${b}.`,
    tr: `Şimdi büyük sayılarla! ${a} elman var: ${p.tr}. Dedenin ${b} elmaya ihtiyacı var.`,
  }), // NEW
  bIntroP: (a: number, b: number, p: Bi): Bi => ({
    de: `Jetzt du, mit grossen Zahlen! Du hast ${a} Äpfel: ${p.de}. Opa braucht ${b}.`,
    tr: `Şimdi sen, büyük sayılarla! ${a} elman var: ${p.tr}. Dedenin ${b} elmaya ihtiyacı var.`,
  }), // NEW
  bDo: (bt: number, bo: number): Bi => ({
    de: `Gib Opa ${bt} ${one(bt, "Sack", "Säcke")} und ${bo} ${one(bo, "einzelnen Apfel", "einzelne Äpfel")}.`,
    tr: `Dedeye ${bt} torba ve ${bo} tek elma ver.`,
  }), // NEW
  bOpenHint: (rest: number): Bi => ({
    de: `Zu wenig einzelne Äpfel! Opa braucht noch ${count(rest, { de: ["Apfel", "Äpfel"], tr: "elma" }).de}. Mach einen Sack auf: Zieh ihn auf das Brett.`, // num-ok: count() gives "1 Apfel"
    tr: `Tek elman çok az! Dedeye ${rest} tane daha lazım. Bir torbayı aç: Onu tahtaya sürükle.`,
  }), // NEW
  bOpened: { de: "Ritsch! Der Sack ist offen: 10 einzelne Äpfel mehr.", tr: "Cırt! Torba açıldı: 10 tek elma daha." }, // NEW
  bNotNeeded: { de: "Du hast noch genug einzelne Äpfel. Gib zuerst diese.", tr: "Hâlâ yeterince tek elman var. Önce onları ver." }, // NEW
  bOnlyBags: { de: "Aufmachen kann man nur einen Sack.", tr: "Sadece torba açılabilir." }, // NEW
  bTooManyBags: { de: "Opa hat schon genug Säcke. Er braucht jetzt einzelne Äpfel.", tr: "Dedenin yeterince torbası var. Şimdi ona tek elma lazım." }, // NEW
  bEnoughSingles: { de: "Opa hat schon genug einzelne Äpfel.", tr: "Dedenin yeterince tek elması var." }, // NEW
  bLeft: (a: number, b: number, d: number, p: Bi): Bi => ({
    de: `Danke! Übrig sind: ${p.de}. Das sind ${d}. ${a} minus ${b} gibt ${d}.`, // num-ok: d is at least 71
    tr: `Teşekkürler! Geriye kalan: ${p.tr}. Bu ${d} eder. ${a} eksi ${b}, ${d} eder.`,
  }), // NEW
  bSwap: (a: number, b: number): Bi => ({
    de: `Und jetzt andersherum! Du hast ${b} Äpfel, und Opa braucht ${a}. Kannst du ihm ${a} geben?`,
    tr: `Şimdi tersini yapalım! ${b} elman var ve dedenin ${a} elmaya ihtiyacı var. Ona ${a} elma verebilir misin?`,
  }), // NEW
  bDoAll: { de: "Zieh alle deine Äpfel in Opas Korb.", tr: "Bütün elmalarını dedenin sepetine sürükle." }, // NEW
  bEmpty: (d: number): Bi => ({
    de: `Leer! Aber Opa braucht noch ${d}. Zieh den leeren Platz zu Opa.`, // num-ok: d is at least 71
    tr: `Boş! Ama dedeye hâlâ ${d} elma lazım. Boş yeri dedeye sürükle.`,
  }), // NEW
  bQuestion: { de: "Oh, leer! Was meinst du: Wie viele Äpfel fehlen Opa jetzt?", tr: "Aa, boş! Ne dersin: Dedenin şimdi kaç elması eksik?" }, // NEW
  bMissing: (b: number, a: number, d: number, p: Bi): Bi => ({
    de: `Es fehlen ${d} Äpfel: ${p.de}. ${b} minus ${a} gibt ${d} unter null.`, // num-ok: d is at least 71
    tr: `${d} elma eksik: ${p.tr}. ${b} eksi ${a}, sıfırın ${d} altı eder.`,
  }), // NEW
  crate: { de: "Kiste mit 100 Äpfeln", tr: "100 elmalık kasa" }, // NEW
  bag: { de: "Sack mit 10 Äpfeln", tr: "10 elmalık torba" }, // NEW
  board: { de: "Brett zum Aufmachen", tr: "Açma tahtası" }, // NEW
  boardText: { de: "Hier aufmachen", tr: "Burada aç" }, // NEW
  bDoBags: (bt: number): Bi => ({
    de: `Zieh zuerst ${bt} ${one(bt, "Sack", "Säcke")} in Opas Korb.`,
    tr: `Önce ${bt} torbayı dedenin sepetine sürükle.`,
  }), // NEW
  bDoSingles: { de: "Jetzt die einzelnen Äpfel: Zieh sie in Opas Korb.", tr: "Şimdi tek elmalar: Onları dedenin sepetine sürükle." }, // NEW
  bShowOpen: {
    de: "Oh, die einzelnen Äpfel sind alle weg! Schau zu, ich zeige es dir: Ich lege einen Sack auf das Brett und mache ihn auf.",
    tr: "Aa, tek elmalar bitti! İzle, sana göstereyim: Bir torbayı tahtaya koyup açıyorum.",
  }, // NEW
  bNowYou: { de: "Jetzt du! Zieh die einzelnen Äpfel in Opas Korb.", tr: "Şimdi sen! Tek elmaları dedenin sepetine sürükle." }, // NEW
  showMe: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  helpBigBags: {
    de: "In einem Sack sind 10 Äpfel. Zieh zuerst einen Sack in Opas Korb. Oder klick einfach auf einen Sack.",
    tr: "Bir torbada 10 elma var. Önce bir torbayı dedenin sepetine sürükle. Ya da bir torbaya tıkla.",
  }, // NEW
  helpBigSingles: {
    de: "Jetzt die einzelnen roten Äpfel. Zieh sie einen nach dem anderen in Opas Korb. Oder klick auf einen Apfel.",
    tr: "Şimdi tek kırmızı elmalar. Onları tek tek dedenin sepetine sürükle. Ya da bir elmaya tıkla.",
  }, // NEW
  helpBigOpen: {
    de: "Opa braucht noch einzelne Äpfel, und deine sind alle weg. Zieh einen Sack auf das Brett mit der Schere. Dann ist er offen, und du hast 10 einzelne Äpfel.",
    tr: "Dedeye hâlâ tek elma lazım, seninkiler bitti. Bir torbayı makaslı tahtaya sürükle. Torba açılır ve 10 tek elman olur.",
  }, // NEW
  helpBigSwap: {
    de: "Jetzt hast du nur noch die Äpfel im gelben Rahmen. Zieh sie alle zusammen in Opas Korb, oder klick darauf.",
    tr: "Şimdi sadece sarı çerçevedeki elmaların var. Hepsini birlikte dedenin sepetine sürükle ya da onlara tıkla.",
  }, // NEW
  helpBigDone: {
    de: "Gut gemacht! Klick auf «Jetzt üben». Dann bist du dran.",
    tr: "Aferin! «Şimdi dene» düğmesine tıkla. Sonra sıra sende.",
  }, // NEW
};

function list(items: readonly string[], and: string): string {
  if (items.length <= 1) return items.join("");
  return `${items.slice(0, -1).join(", ")} ${and} ${items[items.length - 1]}`;
}

/** "1 Kiste mit 100, 2 Säcke mit 10 und 3 einzelne Äpfel"; parts that are 0 are left out. */
function partsBi({ h, t, o }: { h: number; t: number; o: number }): Bi {
  const de: string[] = [];
  const tr: string[] = [];
  if (h > 0) {
    de.push(`${h} ${one(h, "Kiste", "Kisten")} mit 100`);
    tr.push(`100'lük ${h} kasa`);
  }
  if (t > 0) {
    de.push(`${t} ${one(t, "Sack", "Säcke")} mit 10`);
    tr.push(`10'luk ${t} torba`);
  }
  if (o > 0) {
    de.push(`${o} ${one(o, "einzelner Apfel", "einzelne Äpfel")}`);
    tr.push(`${o} tek elma`);
  }
  return { de: list(de, "und"), tr: list(tr, "ve") };
}
