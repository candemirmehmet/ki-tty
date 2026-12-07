// Story: giving apples to Dede, 5 - 2 against 2 - 5. Lines without a mark come from the reviewed
// module text (docs/content/v1-threads.md 3.1, prototype/src/text.ts); NEW lines are drafts without
// a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";

export const T = {
  title: { de: "Darf man beim Wegnehmen tauschen?", tr: "Çıkarırken yer değiştirebilir miyiz?" }, // NEW
  intro: {
    de: "Miau! Was passiert, wenn du Äpfel weggibst? Komm, wir finden es heraus!",
    tr: "Miyav! Elmalarını verirsen ne olur? Gel, birlikte bulalım!",
  }, // NEW
  sceneA: {
    de: "Opa backt einen Apfelkuchen. Du hast 5 Äpfel in deinem Korb. Opa braucht 2.",
    tr: "Dede elmalı kek yapıyor. Sepetinde 5 elma var. Dede'nin 2 elmaya ihtiyacı var.",
  }, // NEW
  doA: { de: "Gib Opa 2 Äpfel.", tr: "Dede'ye 2 elma ver." }, // NEW
  leftA: {
    de: "Danke! Schau in deinen Korb: Es bleiben 3 Äpfel. 5 minus 2 gibt 3.",
    tr: "Teşekkürler! Sepetine bak: 3 elma kaldı. 5 eksi 2, 3 eder.",
  }, // NEW
  enough: { de: "Opa hat schon genug, danke!", tr: "Dede'nin elması yetti, teşekkürler!" }, // NEW
  sceneB: {
    de: "Jetzt andersherum. Du hast 2 Äpfel. Opa braucht 5. Kannst du ihm 5 geben?",
    tr: "Şimdi tersini yapalım. 2 elman var. Dede'nin 5 elmaya ihtiyacı var. Ona 5 elma verebilir misin?",
  }, // NEW
  doB: { de: "Gib Opa deine Äpfel.", tr: "Dede'ye elmalarını ver." }, // NEW
  emptyB: {
    de: "Oh! Dein Korb ist leer. Aber Opa braucht noch 3. Versuch es weiter: Zieh den leeren Platz zu Opa.",
    tr: "Aa! Sepetin boş. Ama Dede'nin hâlâ 3 elmaya ihtiyacı var. Devam et: Boş yeri Dede'ye sürükle.",
  }, // NEW
  doGhost: { de: "Zieh den leeren Platz zu Opa.", tr: "Boş yeri Dede'ye sürükle." }, // NEW
  holeOne: { de: "Nichts mehr da! Ein Apfel fehlt.", tr: "Hiç kalmadı! Bir elma eksik." }, // NEW
  holeTwo: { de: "Wieder nichts! Jetzt fehlen 2.", tr: "Yine yok! Şimdi 2 eksik." }, // NEW
  emptyDone: {
    de: "Dir fehlen 3 Äpfel. Schau aufs Thermometer: 3 unter null. 2 minus 5 gibt 3 unter null.",
    tr: "3 elman eksik. Termometreye bak: sıfırın 3 altı. 2 eksi 5, sıfırın 3 altı eder.",
  }, // NEW
  claim: {
    de: "Miau! Ich habe etwas herausgefunden! Beim Zusammenzählen ist die Reihenfolge egal. Also ist 5 minus 2 das Gleiche wie 2 minus 5. Stimmt doch, oder?",
    tr: "Miyav! Bir şey keşfettim! Toplarken sıra önemli değil. O zaman 5 eksi 2, 2 eksi 5 ile aynı. Değil mi?",
  }, // NEW (prototype story 7 with these numbers)
  question: {
    de: "Hat KI-tty recht? Ist 5 minus 2 gleich wie 2 minus 5? Gleich oder anders?",
    tr: "KI-tty haklı mı? 5 eksi 2, 2 eksi 5 ile aynı mı? Aynı mı, farklı mı?",
  }, // NEW (prototype story 7 with these numbers)
  countHint: {
    de: "Klick auf die Äpfel oder die Löcher, dann zählen wir.",
    tr: "Elmalara ya da deliklere tıkla, birlikte sayalım.",
  }, // NEW
  gentleSame: {
    de: "Juhu, du denkst wie ich! Aber warte. Lass uns zählen. Links liegen noch 3 Äpfel im Korb. Und rechts? Da ist der Korb leer, und 3 Äpfel fehlen!",
    tr: "Yaşasın, sen de benim gibi düşünüyorsun! Ama dur. Hadi sayalım. Solda sepette hâlâ 3 elma var. Ya sağda? Orada sepet boş ve 3 elma eksik!",
  }, // NEW
  whyA: {
    de: "Bei 5 minus 2 bleiben 3 Äpfel übrig. Bei 2 minus 5 fehlen 3 Äpfel.",
    tr: "5 eksi 2'de 3 elma kalıyor. 2 eksi 5'te 3 elma eksik kalıyor.",
  }, // NEW
  whyB: { de: "Tauschen ändert nie etwas. Das war doch bei den Äpfeln so.", tr: "Yer değiştirmek hiçbir şeyi değiştirmez. Elmalarda öyleydi." },
  whyC: { de: "2 minus 5 gibt einfach null. Leer ist leer.", tr: "2 eksi 5 sadece sıfır eder. Boş boştur." }, // NEW
  gentleB: {
    de: "Hmm, schau in beide Körbe. Links liegen noch 3 Äpfel. Rechts liegt keiner, und Opa wartet noch auf 3.",
    tr: "Hmm, iki sepete de bak. Solda hâlâ 3 elma var. Sağda hiç yok ve Dede hâlâ 3 elma bekliyor.",
  }, // NEW
  gentleC: {
    de: "Hmm, ist Opa schon zufrieden? Er braucht noch 3 Äpfel. Zähl mit mir die Löcher: Das ist weniger als leer, nämlich 3 unter null.",
    tr: "Hmm, Dede memnun mu? Hâlâ 3 elmaya ihtiyacı var. Benimle delikleri say: Bu boştan da az, sıfırın 3 altı.",
  }, // NEW
  right: {
    de: "Oh! Da habe ich mich vertan. Danke, dass du mir hilfst! 5 minus 2 gibt 3. Aber 2 minus 5 gibt 3 unter null.",
    tr: "Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler! 5 eksi 2, 3 eder. Ama 2 eksi 5, sıfırın 3 altı eder.",
  }, // NEW
  idea: {
    de: "Beim Wegnehmen spielt die Reihenfolge eine Rolle. Du darfst die Zahlen nicht tauschen.",
    tr: "Çıkarırken sıra önemli. Sayıların yerini değiştiremezsin.",
  }, // NEW
  useful: {
    de: "Das hilft dir beim Geld und beim Wetter: Hast du 2 Franken und willst 5 ausgeben, fehlen dir 3. Und sind es 2 Grad, und es wird 5 Grad kälter, dann sind es 3 Grad unter null.",
    tr: "Bu, parada ve havada işine yarar: 2 liran varsa ve 5 lira harcamak istersen, 3 liran eksik kalır. Hava 2 dereceyse ve 5 derece soğursa, sıfırın 3 altına iner.",
  }, // NEW

  // Labels
  apple: { de: "Apfel", tr: "Elma" }, // NEW
  yourBasket: { de: "Dein Korb", tr: "Senin sepetin" }, // NEW
  dedeBasket: { de: "Opas Korb", tr: "Dede'nin sepeti" }, // NEW
  dedeNeeds: (n: number): Bi => ({ de: `Opa braucht ${n}`, tr: `Dede'ye ${n} lazım` }), // NEW
  ghost: { de: "Leerer Platz, kein Apfel mehr", tr: "Boş yer, elma kalmadı" }, // NEW
  missing: { de: "Was fehlt:", tr: "Eksik olanlar:" }, // NEW
  thermo: { de: "Deine Äpfel", tr: "Elmaların" }, // NEW
  value: (v: number): Bi => (v >= 0 ? { de: `${v}`, tr: `${v}` } : { de: `${-v} unter null`, tr: `sıfırın ${-v} altı` }), // NEW
  countApples: { de: "Äpfel im Korb zählen", tr: "Sepetteki elmaları say" }, // NEW
  countHoles: { de: "Löcher zählen", tr: "Delikleri say" }, // NEW

  // Practice
  pScene: (a: number, b: number): Bi => ({
    de: `Jetzt du! Links hast du ${a} Äpfel, und Opa braucht ${b}. Rechts ist es andersherum: Du hast ${b} Äpfel, und Opa braucht ${a}.`,
    tr: `Şimdi sen! Solda ${a} elman var, Dede'nin ${b} elmaya ihtiyacı var. Sağda tam tersi: ${b} elman var, Dede'nin ${a} elmaya ihtiyacı var.`,
  }), // NEW
  pDo: { de: "Zieh deine Äpfel zu Opa, links und rechts.", tr: "Elmalarını Dede'ye sürükle, solda ve sağda." }, // NEW
  pHave: (a: number, b: number): Bi => ({ de: `Du hast ${a}. Opa braucht ${b}.`, tr: `${a} elman var. Dede'ye ${b} lazım.` }), // NEW
  pGive: (n: number): Bi => ({ de: `${n} Äpfel für Opa`, tr: `Dede için ${n} elma` }), // NEW
  pGiveAll: (n: number): Bi => ({ de: `Alle deine ${n} Äpfel für Opa`, tr: `Dede için bütün ${n} elman` }), // NEW
  pEmpty: { de: "Oh, leer! Und Opa wartet noch.", tr: "Aa, boş! Dede hâlâ bekliyor." }, // NEW
  pQuestion: { de: "Was meinst du: Wie viele Äpfel fehlen Opa rechts?", tr: "Ne dersin: Sağda Dede'nin kaç elması eksik?" }, // NEW
  pDoubt: (d: number): Bi => ({
    de: `Hmm, bei so grossen Zahlen ist es bestimmt gleich: Rechts bleiben auch ${d} Äpfel übrig. Oder?`,
    tr: `Hmm, bu kadar büyük sayılarla kesin aynıdır: Sağda da ${d} elma kalır. Değil mi?`,
  }), // NEW
  pOptD: (d: number): Bi => ({ de: `Es fehlen ${d} Äpfel.`, tr: `${d} elma eksik.` }), // NEW
  pOptZero: { de: "Keiner fehlt. Der Korb ist einfach leer.", tr: "Hiç eksik yok. Sepet sadece boş." }, // NEW
  pOptA: (a: number): Bi => ({ de: `Es fehlen ${a} Äpfel, so viele braucht Opa.`, tr: `${a} elma eksik, Dede'ye o kadar lazım.` }), // NEW
  pOptSame: (d: number): Bi => ({ de: `Rechts bleiben auch ${d} Äpfel übrig, wie links.`, tr: `Sağda da soldaki gibi ${d} elma kalır.` }), // NEW
  pRight: (a: number, b: number): Bi => ({
    de: `Genau! ${a} minus ${b} gibt ${a - b}. Aber ${b} minus ${a} gibt ${a - b} unter null.`,
    tr: `Bildin! ${a} eksi ${b}, ${a - b} eder. Ama ${b} eksi ${a}, sıfırın ${a - b} altı eder.`,
  }), // NEW
  pDoubtFixed: {
    de: "Du hast recht, ich habe mich vertan! Auch bei grossen Zahlen darf man beim Wegnehmen nicht tauschen.",
    tr: "Haklısın, yanılmışım! Büyük sayılarda da çıkarırken yer değiştiremeyiz.",
  }, // NEW
  pGentleZero: {
    de: "Hmm, ist Opa schon zufrieden? Schau unter den Tisch und zähl mit mir die Löcher.",
    tr: "Hmm, Dede memnun mu? Masanın altına bak, delikleri benimle say.",
  }, // NEW
  pGentleA: (b: number): Bi => ({
    de: `Hmm, ${b} Äpfel hat Opa schon bekommen. Es fehlen nur noch die Löcher. Zähl mit mir.`,
    tr: `Hmm, Dede ${b} elmayı zaten aldı. Sadece delikler eksik. Benimle say.`,
  }), // NEW
  pGentleSame: {
    de: "Hmm, schau in den rechten Korb. Liegt da noch ein Apfel? Zählen wir lieber die Löcher.",
    tr: "Hmm, sağdaki sepete bak. Orada hâlâ elma var mı? Delikleri sayalım.",
  }, // NEW

  // Further worked examples: the same idea with other numbers and things.
  sameIdea: {
    de: "Das ist wieder die gleiche Idee: Beim Wegnehmen darfst du nicht tauschen.",
    tr: "Yine aynı fikir: Çıkarırken yer değiştiremezsin.",
  }, // NEW
  moreExample: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  seeExamples: { de: "Beispiele anschauen", tr: "Örneklere bak" }, // NEW
  toPractice: { de: "Selber üben", tr: "Kendin dene" }, // NEW
  exTen: {
    intro: { de: "Noch ein Beispiel! Du hast 10 Äpfel. Mama macht Apfelmus und braucht 3.", tr: "Bir örnek daha! 10 elman var. Annen elma püresi yapıyor ve 3 elmaya ihtiyacı var." }, // NEW
    do: { de: "Gib Mama 3 Äpfel.", tr: "Annene 3 elma ver." }, // NEW
    left: { de: "Danke! In deinem Korb bleiben 7 Äpfel. 10 minus 3 gibt 7.", tr: "Teşekkürler! Sepetinde 7 elma kaldı. 10 eksi 3, 7 eder." }, // NEW
    swap: { de: "Und was wäre 3 minus 10? Jetzt hast du 3 Äpfel, und Mama braucht 10.", tr: "Peki 3 eksi 10 ne olur? Şimdi 3 elman var ve annenin 10 elmaya ihtiyacı var." }, // NEW
    doB: { de: "Gib Mama deine Äpfel.", tr: "Annene elmalarını ver." }, // NEW
    empty: { de: "Leer! Mama braucht noch 7. Zieh den leeren Platz zu Mama.", tr: "Boş! Annenin hâlâ 7 elmaya ihtiyacı var. Boş yeri annene sürükle." }, // NEW
    doGhost: { de: "Zieh den leeren Platz zu Mama.", tr: "Boş yeri annene sürükle." }, // NEW
    done: { de: "Es fehlen 7 Äpfel. 3 minus 10 gibt 7 unter null.", tr: "7 elma eksik. 3 eksi 10, sıfırın 7 altı eder." }, // NEW
    needs: (n: number): Bi => ({ de: `Mama braucht ${n}`, tr: `Annene ${n} lazım` }), // NEW
    spot: { de: "Mamas Schüssel", tr: "Annenin kâsesi" }, // NEW
    yours: { de: "Dein Korb", tr: "Senin sepetin" }, // NEW
    item: { de: "Apfel", tr: "Elma" }, // NEW
    ghost: { de: "Leerer Platz, kein Apfel mehr", tr: "Boş yer, elma kalmadı" }, // NEW
    thermo: { de: "Deine Äpfel", tr: "Elmaların" }, // NEW
  },
  exGuetzli: {
    intro: { de: "Noch ein Beispiel! Auf deinem Teller liegen 6 Guetzli. Oma möchte 4 zum Tee.", tr: "Bir örnek daha! Tabağında 6 kurabiye var. Babaanne çayının yanına 4 kurabiye istiyor." }, // NEW
    do: { de: "Gib Oma 4 Guetzli.", tr: "Babaanne'ye 4 kurabiye ver." }, // NEW
    left: { de: "Danke! Auf deinem Teller bleiben 2 Guetzli. 6 minus 4 gibt 2.", tr: "Teşekkürler! Tabağında 2 kurabiye kaldı. 6 eksi 4, 2 eder." }, // NEW
    swap: { de: "Und was wäre 4 minus 6? Jetzt hast du 4 Guetzli, und Oma möchte 6.", tr: "Peki 4 eksi 6 ne olur? Şimdi 4 kurabiyen var ve Babaanne 6 kurabiye istiyor." }, // NEW
    doB: { de: "Gib Oma deine Guetzli.", tr: "Babaanne'ye kurabiyelerini ver." }, // NEW
    empty: { de: "Leer! Oma möchte noch 2. Zieh den leeren Platz zu Oma.", tr: "Boş! Babaanne hâlâ 2 kurabiye istiyor. Boş yeri Babaanne'ye sürükle." }, // NEW
    doGhost: { de: "Zieh den leeren Platz zu Oma.", tr: "Boş yeri Babaanne'ye sürükle." }, // NEW
    done: { de: "Es fehlen 2 Guetzli. 4 minus 6 gibt 2 unter null.", tr: "2 kurabiye eksik. 4 eksi 6, sıfırın 2 altı eder." }, // NEW
    needs: (n: number): Bi => ({ de: `Oma möchte ${n}`, tr: `Babaanne ${n} istiyor` }), // NEW
    spot: { de: "Omas Teller", tr: "Babaanne'nin tabağı" }, // NEW
    yours: { de: "Dein Teller", tr: "Senin tabağın" }, // NEW
    item: { de: "Guetzli", tr: "Kurabiye" }, // NEW
    ghost: { de: "Leerer Platz, kein Guetzli mehr", tr: "Boş yer, kurabiye kalmadı" }, // NEW
    thermo: { de: "Deine Guetzli", tr: "Kurabiyelerin" }, // NEW
  },

  // Big numbers, the owner's 123 - 14: crates of a hundred, bags of ten, single apples. A bag is opened
  // to get enough single apples. All NEW (drafts).
  parts: partsBi,
  bIntroEx: (a: number, b: number, p: Bi): Bi => ({
    de: `Jetzt mit grossen Zahlen! Du hast ${a} Äpfel: ${p.de}. Opa braucht ${b}.`,
    tr: `Şimdi büyük sayılarla! ${a} elman var: ${p.tr}. Dede'nin ${b} elmaya ihtiyacı var.`,
  }), // NEW
  bIntroP: (a: number, b: number, p: Bi): Bi => ({
    de: `Jetzt du, mit grossen Zahlen! Du hast ${a} Äpfel: ${p.de}. Opa braucht ${b}.`,
    tr: `Şimdi sen, büyük sayılarla! ${a} elman var: ${p.tr}. Dede'nin ${b} elmaya ihtiyacı var.`,
  }), // NEW
  bDo: (bt: number, bo: number): Bi => ({
    de: `Gib Opa ${bt} ${bt === 1 ? "Sack" : "Säcke"} und ${bo} ${bo === 1 ? "einzelnen Apfel" : "einzelne Äpfel"}.`,
    tr: `Dede'ye ${bt} torba ve ${bo} tek elma ver.`,
  }), // NEW
  bOpenHint: (rest: number): Bi => ({
    de: `Zu wenig einzelne Äpfel! Opa braucht noch ${rest}. Mach einen Sack auf: Zieh ihn auf das Brett.`,
    tr: `Tek elma yetmiyor! Dede'ye ${rest} tane daha lazım. Bir torbayı aç: Onu tahtaya sürükle.`,
  }), // NEW
  bOpened: { de: "Ritsch! Der Sack ist offen: 10 einzelne Äpfel mehr.", tr: "Cırt! Torba açıldı: 10 tek elma daha." }, // NEW
  bNotNeeded: { de: "Du hast noch genug einzelne Äpfel. Gib zuerst die.", tr: "Hâlâ yeterince tek elman var. Önce onları ver." }, // NEW
  bOnlyBags: { de: "Aufmachen kann man nur einen Sack.", tr: "Sadece torba açılabilir." }, // NEW
  bTooManyBags: { de: "Opa hat schon genug Säcke. Er braucht jetzt einzelne Äpfel.", tr: "Dede'nin yeterince torbası var. Şimdi tek elma lazım." }, // NEW
  bEnoughSingles: { de: "Opa hat schon genug einzelne Äpfel.", tr: "Dede'nin yeterince tek elması var." }, // NEW
  bLeft: (a: number, b: number, d: number, p: Bi): Bi => ({
    de: `Danke! Übrig sind: ${p.de}. Das sind ${d}. ${a} minus ${b} gibt ${d}.`,
    tr: `Teşekkürler! Geriye kalan: ${p.tr}. Bu ${d} eder. ${a} eksi ${b}, ${d} eder.`,
  }), // NEW
  bSwap: (a: number, b: number): Bi => ({
    de: `Und jetzt andersherum! Du hast ${b} Äpfel, und Opa braucht ${a}. Kannst du ihm ${a} geben?`,
    tr: `Şimdi tersini yapalım! ${b} elman var ve Dede'nin ${a} elmaya ihtiyacı var. Ona ${a} elma verebilir misin?`,
  }), // NEW
  bDoAll: { de: "Gib Opa alle deine Äpfel.", tr: "Dede'ye bütün elmalarını ver." }, // NEW
  bEmpty: (d: number): Bi => ({
    de: `Leer! Aber Opa braucht noch ${d}. Zieh den leeren Platz zu Opa.`,
    tr: `Boş! Ama Dede'ye hâlâ ${d} elma lazım. Boş yeri Dede'ye sürükle.`,
  }), // NEW
  bQuestion: { de: "Oh, leer! Was meinst du: Wie viele Äpfel fehlen Opa jetzt?", tr: "Aa, boş! Ne dersin: Dede'nin şimdi kaç elması eksik?" }, // NEW
  bMissing: (b: number, a: number, d: number, p: Bi): Bi => ({
    de: `Es fehlen ${d} Äpfel: ${p.de}. ${b} minus ${a} gibt ${d} unter null.`,
    tr: `${d} elma eksik: ${p.tr}. ${b} eksi ${a}, sıfırın ${d} altı eder.`,
  }), // NEW
  crate: { de: "Kiste mit 100 Äpfeln", tr: "100 elmalık kasa" }, // NEW
  bag: { de: "Sack mit 10 Äpfeln", tr: "10 elmalık torba" }, // NEW
  board: { de: "Brett zum Aufmachen", tr: "Açma tahtası" }, // NEW
  boardText: { de: "Hier aufmachen", tr: "Burada aç" }, // NEW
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
    de.push(`${h} ${h === 1 ? "Kiste" : "Kisten"} mit 100`);
    tr.push(`100'lük ${h} kasa`);
  }
  if (t > 0) {
    de.push(`${t} ${t === 1 ? "Sack" : "Säcke"} mit 10`);
    tr.push(`10'luk ${t} torba`);
  }
  if (o > 0) {
    de.push(`${o} ${o === 1 ? "einzelner Apfel" : "einzelne Äpfel"}`);
    tr.push(`${o} tek elma`);
  }
  return { de: list(de, "und"), tr: list(tr, "ve") };
}
