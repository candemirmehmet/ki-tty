// Story "sharing": dividing is fair sharing, and the same as making groups; sometimes something is left
// over. Every line here is NEW: a draft without a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";

const num = (n: number): Bi => ({ de: String(n), tr: String(n) });

export const T = {
  num,
  title: { de: "Gerecht teilen", tr: "Adil paylaşmak" }, // NEW
  intro: {
    de: "Miau! Riechst du das? Oma hat 12 Guetzli gebacken. Sie sind für 3 Teller: für Papa, für Mama und für dich.",
    tr: "Miyav! Bu kokuyu alıyor musun? Babaanne 12 kurabiye pişirdi. Kurabiyeler 3 tabak için: baban, annen ve sen.",
  }, // NEW
  deal: {
    de: "Teil die Guetzli aus wie Spielkarten: Jeder Teller bekommt eins, dann wieder jeder eins, bis keins mehr da ist.",
    tr: "Kurabiyeleri iskambil kâğıdı dağıtır gibi dağıt: Her tabağa bir tane, sonra yine her tabağa bir tane, hiç kalmayana kadar.",
  }, // NEW
  doDeal: {
    de: "Zieh ein Guetzli auf einen Teller. Oder klick zuerst das Guetzli, dann den Teller.",
    tr: "Bir kurabiyeyi bir tabağa sürükle. Ya da önce kurabiyeye, sonra tabağa tıkla.",
  }, // NEW
  dealRule: {
    de: "Wie beim Kartenverteilen: Zuerst bekommt jeder Teller eins, erst dann gibt es das nächste.",
    tr: "Kâğıt dağıtır gibi: Önce her tabak bir tane alır, ondan sonra sıradaki gelir.",
  }, // NEW
  roundDone: { de: "Eine Runde fertig! Alle haben gleich viele.", tr: "Bir tur bitti! Herkeste eşit sayıda var." }, // NEW
  dealt: {
    de: "Fertig! Auf jedem Teller liegen 4 Guetzli. 12 Guetzli auf 3 Teller: 4 für jeden. Das ist Teilen.",
    tr: "Bitti! Her tabakta 4 kurabiye var. 12 kurabiye 3 tabağa: herkese 4. İşte bu bölmek.",
  }, // NEW
  bagsScene: {
    de: "Jetzt packt Oma die gleichen 12 Guetzli für die Nachbarn in Säckli. In jedes Säckli kommen 4. Wie viele Säckli gibt das? Was glaubst du?",
    tr: "Şimdi babaanne aynı 12 kurabiyeyi komşular için poşetlere koyuyor. Her poşete 4 tane giriyor. Kaç poşet olur? Sence?",
  }, // NEW
  bagsN: (n: number): Bi => ({ de: `${n} Säckli`, tr: `${n} poşet` }), // NEW
  packCheck: { de: "Packen wir ein und schauen!", tr: "Paketleyelim ve bakalım!" }, // NEW
  doPack: {
    de: "Klick ein Guetzli oder zieh es in das offene Säckli.",
    tr: "Bir kurabiyeye tıkla ya da açık poşete sürükle.",
  }, // NEW
  bagFull: { de: "Ein Säckli ist voll!", tr: "Bir poşet doldu!" }, // NEW
  bagsDone: (hit: boolean): Bi =>
    hit
      ? { de: "3 Säckli, genau wie du gedacht hast!", tr: "3 poşet, tam düşündüğün gibi!" }
      : { de: "Schau: Es sind 3 Säckli.", tr: "Bak: 3 poşet oldu." }, // NEW
  bothWays: {
    de: "Lustig! Beim Austeilen auf 3 Teller bekommt jeder 4. Beim Packen zu je 4 gibt es 3 Säckli. Es ist die gleiche Rechnung, nur von der anderen Seite.",
    tr: "Ne ilginç! 3 tabağa dağıtınca herkese 4 düşüyor. 4'er 4'er paketleyince 3 poşet oluyor. Aynı işlem, sadece öbür taraftan bakıyoruz.",
  }, // NEW
  claimScene: {
    de: "Am nächsten Tag backt Oma 13 Guetzli, für 4 Teller: Papa, Mama, Opa und dich. Ich habe schon ausgeteilt. Jeder hat 3, und eins war übrig.",
    tr: "Ertesi gün babaanne 13 kurabiye pişiriyor, 4 tabak için: baban, annen, deden ve sen. Ben dağıttım bile. Herkeste 3 tane var, bir tane de arttı.",
  }, // NEW
  claim: {
    de: "Das letzte lege ich einfach auf Papas Teller. Dann hat ein Teller halt mehr. Das ist auch gerecht!",
    tr: "Sonuncuyu babanın tabağına koydum. Bir tabakta biraz fazla olsun. Bu da adil!",
  }, // NEW
  question: { de: "Was meinst du? Ist das gerecht?", tr: "Sen ne dersin? Bu adil mi?" }, // NEW
  fairBtn: { de: "Ja, das ist gerecht", tr: "Evet, adil" }, // NEW
  unfairBtn: { de: "Nein, nicht gerecht", tr: "Hayır, adil değil" }, // NEW
  countHint: { de: "Klick auf einen Teller, dann zählen wir.", tr: "Bir tabağa tıkla, birlikte sayalım." }, // NEW
  gentleFair: { de: "Hmm, zählen wir jeden Teller zusammen.", tr: "Hmm, her tabağı birlikte sayalım." }, // NEW
  countedFair: {
    de: "Papa hat 4, alle anderen haben 3. Bekommen alle gleich viel? Was meinst du jetzt?",
    tr: "Babanda 4 tane var, diğerlerinde 3. Herkes eşit mi aldı? Şimdi ne dersin?",
  }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Dann hat Papa mehr als alle anderen. Ich nehme das Guetzli wieder weg.",
    tr: "Haklısın, yanılmışım! O zaman babanın herkesten fazlası olur. Kurabiyeyi geri alıyorum.",
  }, // NEW
  whyA: {
    de: "Gerecht heisst: Jeder bekommt gleich viel. Das letzte Guetzli bleibt als Rest übrig.",
    tr: "Adil demek, herkes eşit alır demek. Son kurabiye kalan olarak artar.",
  }, // NEW
  whyB: { de: "Papa ist der Grösste. Er darf mehr haben.", tr: "Baban en büyüğü. Onun daha fazla alması normal." }, // NEW
  whyC: { de: "13 Guetzli kann man gar nicht teilen.", tr: "13 kurabiye hiç paylaştırılamaz." }, // NEW
  gentleB: {
    de: "Hmm, beim gerechten Teilen zählt nicht, wer gross ist. Jeder Teller bekommt gleich viele. Zählen wir nochmal.",
    tr: "Hmm, adil paylaşırken kimin büyük olduğu önemli değil. Her tabak eşit sayıda alır. Bir daha sayalım.",
  }, // NEW
  gentleC: {
    de: "Hmm, teilen geht schon! Jeder bekommt 3, nur eins bleibt übrig. Zähl mit, Teller für Teller.",
    tr: "Hmm, paylaştırılıyor aslında! Herkes 3 alıyor, sadece bir tane artıyor. Tabak tabak birlikte sayalım.",
  }, // NEW
  restCount: { de: "Und 1 übrig. Zusammen 13.", tr: "Bir de artan 1 tane. Hepsi 13." }, // NEW
  right: {
    de: "Schnurr! Genau! 13 geteilt durch 4 gibt 3, und 1 bleibt übrig. Das nennt man den Rest.",
    tr: "Mır mır! Bildin! 13 bölü 4, 3 eder, 1 de artar. Buna kalan denir.",
  }, // NEW
  restUse: {
    de: "Mit dem Rest macht Oma etwas Kluges: Sie bricht ihn in 4 Stückli, oder sie hebt ihn für morgen auf.",
    tr: "Babaanne kalanla akıllıca bir şey yapar: Onu 4 parçaya böler ya da yarına saklar.",
  }, // NEW
  ideaIntro: {
    de: "Schau dir die 12 Guetzli von vorher nochmal an. Ich lege die Teller untereinander. Klick auf «Reihen zählen».",
    tr: "Önceki 12 kurabiyeye bir daha bak. Tabakları alt alta koydum. «Sıraları say» düğmesine tıkla.",
  }, // NEW
  showBtn: { de: "Reihen zählen", tr: "Sıraları say" }, // NEW
  idea: {
    de: "Teilen ist Malrechnen rückwärts. 3 mal 4 ist 12, darum ist 12 geteilt durch 3 gleich 4, und 12 geteilt durch 4 gleich 3.",
    tr: "Bölmek, çarpmanın tersidir. 3 kere 4, 12 eder. Bu yüzden 12 bölü 3, 4 eder; 12 bölü 4 de 3 eder.",
  }, // NEW
  useful: {
    de: "Das brauchst du oft: eine Pizza für Freunde, Mannschaften im Turnen, wie viele Autos es für einen Ausflug braucht. Wer das Einmaleins kennt, muss nicht alles austeilen. Er weiss es sofort.",
    tr: "Buna sık ihtiyacın olur: arkadaşlarla pizza, beden dersinde takımlar, bir gezi için kaç araba lazım. Çarpım tablosunu bilen her şeyi tek tek dağıtmaz, sonucu hemen bilir.",
  }, // NEW
  moreBtn: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  moreOrPractice: {
    de: "Willst du noch ein Beispiel? Oder magst du gleich selber üben?",
    tr: "Bir örnek daha ister misin? Yoksa hemen kendin mi denemek istersin?",
  }, // NEW
  you: { de: "Du", tr: "Sen" }, // NEW
  guetzli: { de: "Guetzli", tr: "Kurabiye" }, // NEW
  plateOf: (who: Bi): Bi => ({ de: `Teller: ${who.de}`, tr: `Tabak: ${who.tr}` }), // NEW
  plateCount: (who: Bi, n: number): Bi => ({
    de: `Teller: ${who.de}, ${n} Guetzli. Klick zum Zählen.`,
    tr: `Tabak: ${who.tr}, ${n} kurabiye. Saymak için tıkla.`,
  }), // NEW
  openBag: { de: "Offenes Säckli", tr: "Açık poşet" }, // NEW
  rest: { de: "Rest", tr: "Kalan" }, // NEW
  restBox: { de: "Rest: 1 Guetzli", tr: "Kalan: 1 kurabiye" }, // NEW
  rowsPic: { de: "3 Reihen mit je 4 Guetzli", tr: "3 sıra, her sırada 4 kurabiye" }, // NEW

  // Two shorter worked examples.
  ex: {
    marbles: {
      intro: {
        de: "Ein Geburtstag! Mama hat 20 Murmeln für 5 Kinder. Jedes Kind soll gleich viele bekommen. Teil sie aus, Runde für Runde.",
        tr: "Bir doğum günü! Annenin 5 çocuk için 20 bilyesi var. Her çocuk eşit sayıda almalı. Tur tur dağıt.",
      }, // NEW
      btn: { de: "Eine Runde austeilen", tr: "Bir tur dağıt" }, // NEW
      done: {
        de: "Jedes Kind hat 4 Murmeln. 20 geteilt durch 5 gibt 4, weil 5 mal 4 gleich 20 ist. Hast du es gehört? 5, 10, 15, 20: Wir haben in Fünferschritten gezählt.",
        tr: "Her çocukta 4 bilye var. 20 bölü 5, 4 eder, çünkü 5 kere 4, 20 eder. Duydun mu? 5, 10, 15, 20: Beşer beşer saydık.",
      }, // NEW
      pile: (n: number): Bi => ({ de: `${n} Murmeln`, tr: `${n} bilye` }), // NEW
      kid: (i: number, n: number): Bi => ({ de: `Kind ${i}: ${n} Murmeln`, tr: `${i}. çocuk: ${n} bilye` }), // NEW
    },
    eggs: {
      intro: {
        de: "Opa holt 17 Eier vom Bauernhof. In eine Schachtel passen 6. Wie viele Schachteln werden voll?",
        tr: "Deden çiftlikten 17 yumurta aldı. Bir kutuya 6 tane sığıyor. Kaç kutu dolar?",
      }, // NEW
      btn: { de: "Eine Schachtel füllen", tr: "Bir kutu doldur" }, // NEW
      full: { de: "Eine Schachtel ist voll!", tr: "Bir kutu doldu!" }, // NEW
      done: {
        de: "Nur noch 5 Eier. Die reichen nicht für eine ganze Schachtel. 17 Eier: 2 volle Schachteln, und 5 bleiben übrig. 2 mal 6 ist 12, und 5 dazu gibt 17.",
        tr: "Sadece 5 yumurta kaldı. Tam bir kutuya yetmez. 17 yumurta: 2 dolu kutu ve 5 tane artıyor. 2 kere 6, 12 eder; 5 de eklenince 17.",
      }, // NEW
      pile: (n: number): Bi => ({ de: `${n} Eier`, tr: `${n} yumurta` }), // NEW
      box: (i: number, n: number): Bi => ({ de: `Schachtel ${i}: ${n} Eier`, tr: `${i}. kutu: ${n} yumurta` }), // NEW
    },
  },

  // Practice
  pScene: (total: number, g: number, steep: boolean): Bi => ({
    de: `Neue Guetzli! ${total} Guetzli für ${g} Teller.${steep ? " Viele davon sind in Zehnerpacks." : ""}`,
    tr: `Yeni kurabiyeler! ${g} tabak için ${total} kurabiye.${steep ? " Çoğu onluk paketlerde." : ""}`,
  }), // NEW
  pAsk: { de: "Was glaubst du: Wie viele bekommt jeder Teller?", tr: "Sence her tabağa kaç tane düşer?" }, // NEW
  pCheck: { de: "Teilen wir aus und schauen!", tr: "Dağıtalım ve bakalım!" }, // NEW
  pTensFirst: {
    de: "Teilen wir aus und schauen! Zuerst die Zehnerpacks, das geht schneller.",
    tr: "Dağıtalım ve bakalım! Önce onluk paketler, böylesi daha hızlı.",
  }, // NEW
  tensBtn: { de: "Zehnerpacks austeilen", tr: "Onluk paketleri dağıt" }, // NEW
  tensDealt: (per: number): Bi => ({
    de: `Jeder Teller bekommt ${per * 10} Guetzli in Zehnerpacks.`,
    tr: `Her tabağa onluk paketlerle ${per * 10} kurabiye düştü.`,
  }), // NEW
  tensLeft: (left: number): Bi => ({
    de: `${left * 10} Guetzli in Packs reichen nicht mehr für jeden. Die öffnen wir.`,
    tr: `Paketlerde kalan ${left * 10} kurabiye herkese yetmiyor. Onları açalım.`,
  }), // NEW
  tensFew: (tens: number, g: number): Bi => ({
    de: `Nur ${tens} Zehnerpacks für ${g} Teller: Das reicht nicht für jeden. Die öffnen wir.`,
    tr: `${g} tabak için sadece ${tens} onluk paket var: Herkese yetmiyor. Onları açalım.`,
  }), // NEW
  openBtn: { de: "Packs öffnen", tr: "Paketleri aç" }, // NEW
  opened: (ones: number): Bi => ({
    de: `Jetzt liegen ${ones} einzelne Guetzli da. Weiter Runde für Runde.`,
    tr: `Şimdi ${ones} tane tek kurabiye var. Tur tur devam.`,
  }), // NEW
  roundBtn: { de: "Eine Runde austeilen", tr: "Bir tur dağıt" }, // NEW
  roundHint: { de: "Bei jeder Runde bekommt jeder Teller eins.", tr: "Her turda her tabağa bir tane gider." }, // NEW
  pDone: (q: number, r: number, hit: boolean): Bi => ({
    de: `${hit ? "Genau wie du gedacht hast! " : ""}Jeder Teller hat ${q}.${r > 0 ? ` ${r} ${r === 1 ? "bleibt" : "bleiben"} übrig: Das ist der Rest.` : " Nichts bleibt übrig."}`,
    tr: `${hit ? "Tam düşündüğün gibi! " : ""}Her tabakta ${q} tane var.${r > 0 ? ` ${r} tane arttı: Bu kalan.` : " Hiç artmadı."}`,
  }), // NEW
  pMul: (g: number, q: number, r: number): Bi =>
    r === 0
      ? { de: `${g} mal ${q} ist ${g * q}.`, tr: `${g} kere ${q}, ${g * q} eder.` }
      : {
          de: `${g} mal ${q} ist ${g * q}, und ${r} dazu gibt ${g * q + r}.`,
          tr: `${g} kere ${q}, ${g * q} eder; ${r} de eklenince ${g * q + r}.`,
        }, // NEW
  pMore: {
    de: "Willst du nochmal mit neuen Zahlen? Oder steiler?",
    tr: "Yeni sayılarla bir daha ister misin? Yoksa daha zor mu?",
  }, // NEW
  pPile: (n: number): Bi => ({ de: `${n} Guetzli warten`, tr: `${n} kurabiye bekliyor` }), // NEW
  pPlate: (i: number, n: number): Bi => ({ de: `Teller ${i}: ${n} Guetzli`, tr: `${i}. tabak: ${n} kurabiye` }), // NEW
};
