// Story "sharing": dividing is fair sharing, and the same as making groups; sometimes something is left
// over. Every line here is NEW: a draft without a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";
import { one } from "../../kit/numbers.ts";

const num = (n: number): Bi => ({ de: String(n), tr: String(n) });

export const T = {
  num,
  title: { de: "Gerecht teilen", tr: "Adil paylaşmak" }, // NEW
  intro: {
    de: "Miau! Riechst du das? Oma hat 12 Guetzli gebacken. Sie sind für 3 Teller: für Papa, für Mama und für dich.",
    tr: "Miyav! Bu kokuyu alıyor musun? Babaanne 12 kurabiye pişirdi. Kurabiyeler 3 tabak için: baban, annen ve sen.",
  }, // NEW
  deal: {
    de: "Teil die Guetzli aus wie Spielkarten. Jeder Teller bekommt eins, dann wieder jeder eins. So lange, bis alle verteilt sind.",
    tr: "Kurabiyeleri iskambil kâğıdı dağıtır gibi dağıt. Her tabağa bir tane, sonra yine her tabağa bir tane. Hepsi dağıtılana kadar devam et.",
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
    tr: "Bitti! Her tabakta 4 kurabiye var. 12 kurabiye 3 tabağa: herkese 4. İşte bölmek bu.",
  }, // NEW
  bagsScene: {
    de: "Jetzt packt Oma die gleichen 12 Guetzli für die Nachbarn in Säckli. In jedes Säckli kommen 4. Wie viele Säckli gibt das? Was glaubst du?",
    tr: "Şimdi babaanne aynı 12 kurabiyeyi komşular için poşetlere koyuyor. Her poşete 4 tane koyuyor. Sence kaç poşet olur?",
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
    tr: "Ne ilginç! 3 tabağa dağıtınca herkese 4 düşüyor. Poşetlere dörder dörder koyunca 3 poşet oluyor. Aynı işlem, sadece öbür taraftan bakıyoruz.",
  }, // NEW
  claimScene: {
    de: "Am nächsten Tag backt Oma 13 Guetzli, für 4 Teller: Papa, Mama, Opa und dich. Ich habe schon ausgeteilt. Jeder hat 3, und eins ist übrig.",
    tr: "Ertesi gün babaanne 13 kurabiye pişiriyor, 4 tabak için: baban, annen, deden ve sen. Ben dağıttım bile. Herkeste 3 tane var, bir tane de arttı.",
  }, // NEW
  claim: {
    de: "Das letzte lege ich einfach auf Papas Teller. Dann hat ein Teller halt mehr. Das ist auch gerecht!",
    tr: "Sonuncuyu da babanın tabağına koydum. Bir tabakta bir tane fazla olsun. Bu da adil!",
  }, // NEW
  question: { de: "Was meinst du? Ist das gerecht?", tr: "Sen ne dersin? Bu adil mi?" }, // NEW
  fairBtn: { de: "Ja, das ist gerecht", tr: "Evet, adil" }, // NEW
  unfairBtn: { de: "Nein, das ist ungerecht", tr: "Hayır, bu haksızlık" }, // NEW
  gentleFair: { de: "Hmm, zählen wir jeden Teller gemeinsam.", tr: "Hmm, her tabağı birlikte sayalım." }, // NEW
  countedFair: {
    de: "Papa hat 4, alle anderen haben 3. Bekommen alle gleich viel? Was meinst du jetzt?",
    tr: "Babanın tabağında 4 tane var, diğerlerinde 3. Herkes eşit mi aldı? Şimdi ne dersin?",
  }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! So hat Papa mehr als alle anderen. Ich nehme das Guetzli wieder weg.",
    tr: "Haklısın, yanılmışım! Böyle babanın herkesten fazlası oluyor. Kurabiyeyi geri alıyorum.",
  }, // NEW
  whyA: {
    de: "Gerecht heisst: Jeder bekommt gleich viel. Das letzte Guetzli bleibt als Rest übrig.",
    tr: "Adil demek, herkesin eşit alması demek. Son kurabiye de kalan olarak artar.",
  }, // NEW
  whyB: { de: "Papa ist der Grösste. Er darf mehr haben.", tr: "Baban en büyüğü. Onun daha fazla alması normal." }, // NEW
  whyC: { de: "13 Guetzli kann man gar nicht teilen.", tr: "13 kurabiye hiç paylaştırılamaz." }, // NEW neg-ok: a wrong reason card she must judge
  gentleB: {
    de: "Hmm, beim gerechten Teilen bekommen alle gleich viele, Grosse und Kleine. Zählen wir nochmal.",
    tr: "Hmm, adil paylaşırken büyük küçük herkes eşit sayıda alır. Bir daha sayalım.",
  }, // NEW
  gentleC: {
    de: "Hmm, Teilen geht schon! Jeder bekommt 3, nur eins bleibt übrig. Zähl mit, Teller für Teller.",
    tr: "Hmm, paylaştırılıyor aslında! Herkes 3 alıyor, sadece bir tane artıyor. Tabak tabak birlikte sayalım.",
  }, // NEW
  restCount: { de: "Und 1 bleibt übrig. Zusammen sind es 13.", tr: "Bir de 1 tane artıyor. Hepsi birlikte 13." }, // NEW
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
    de: "Teilen ist Malrechnen rückwärts. 3 mal 4 ist 12. Darum ist 12 geteilt durch 3 gleich 4. Und 12 geteilt durch 4 ist 3.",
    tr: "Bölmek, çarpmanın tersidir. 3 kere 4, 12 eder. Bu yüzden 12 bölü 3, 4 eder. 12 bölü 4 de 3 eder.",
  }, // NEW
  useful: {
    de: "Das brauchst du oft: eine Pizza für Freunde, Mannschaften im Turnen, wie viele Autos es für einen Ausflug braucht. Wer das Einmaleins kennt, rechnet es im Kopf aus und weiss es sofort.",
    tr: "Buna sık ihtiyacın olur: arkadaşlarla pizza, beden dersinde takımlar, bir gezi için kaç araba lazım. Çarpım tablosunu bilen bunu kafadan hesaplar ve sonucu hemen bilir.",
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

  // What to do now: KI-tty's instructions, the hints under the scene and the help button.
  helpIntro: {
    de: "Klick auf den Knopf «Los geht's!». Dann fangen wir an.",
    tr: "«Hadi başlayalım!» düğmesine tıkla. Sonra başlarız.",
  }, // NEW
  showMeBtn: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  dealAskShow: {
    de: "Klick auf «Zeig es mir». Dann mache ich die erste Runde vor.",
    tr: "«Bana göster» düğmesine tıkla. İlk turu ben göstereyim.",
  }, // NEW
  hShow: { de: "Klick auf «Zeig es mir».", tr: "«Bana göster» düğmesine tıkla." }, // NEW
  helpShow: {
    de: "Ich zeige dir zuerst, wie man austeilt. Klick auf den Knopf «Zeig es mir». Dann schau gut zu.",
    tr: "Önce sana nasıl dağıtacağını göstereyim. «Bana göster» düğmesine tıkla. Sonra iyi izle.",
  }, // NEW
  dealWatch: {
    de: "Schau zu, ich zeige es dir. Papa bekommt eins, Mama bekommt eins, du bekommst eins.",
    tr: "İzle, sana göstereyim. Babana bir tane, annene bir tane, sana bir tane.",
  }, // NEW
  dealYou: {
    de: "Jetzt du! Mach die nächste Runde. Zieh ein Guetzli auf einen gelben Teller. Oder klick zuerst das Guetzli, dann den Teller.",
    tr: "Şimdi sen! Sıradaki turu sen yap. Bir kurabiyeyi sarı bir tabağa sürükle. Ya da önce kurabiyeye, sonra tabağa tıkla.",
  }, // NEW
  hDeal: { de: "Zieh ein Guetzli auf einen gelben Teller.", tr: "Bir kurabiyeyi sarı bir tabağa sürükle." }, // NEW
  helpDeal: {
    de: "Nimm ein Guetzli von links. Leg es auf einen gelben Teller. Gelb heisst: Dieser Teller wartet in dieser Runde noch auf sein Guetzli.",
    tr: "Soldan bir kurabiye al. Sarı bir tabağa koy. Sarı renk şu demek: Bu tabak bu turda hâlâ kurabiyesini bekliyor.",
  }, // NEW
  bagsPick: { de: "Klick auf die Zahl, die du für richtig hältst.", tr: "Sence doğru olan sayıya tıkla." }, // NEW
  helpGuess: {
    de: "Oma packt immer 4 Guetzli in ein Säckli. Wie viele Säckli gibt das mit 12 Guetzli? Klick auf 2, 3 oder 4 Säckli. Du darfst raten.",
    tr: "Babaanne her poşete 4 kurabiye koyuyor. 12 kurabiyeyle kaç poşet olur? 2, 3 ya da 4 poşete tıkla. Tahmin edebilirsin.",
  }, // NEW
  helpPack: {
    de: "Nimm ein Guetzli von links und leg es in das offene Säckli. Ein Klick auf das Guetzli genügt. Wenn 4 drin sind, ist das Säckli voll.",
    tr: "Soldan bir kurabiye al ve açık poşete koy. Kurabiyeye bir kez tıklaman yeter. İçinde 4 tane olunca poşet dolar.",
  }, // NEW
  decideAsk: {
    de: "Klick auf die Teller, dann zählen wir. Wähl danach unten: Ja oder Nein.",
    tr: "Tabaklara tıkla, birlikte sayalım. Sonra aşağıda seç: Evet ya da Hayır.",
  }, // NEW
  hDecide: { de: "Zähl die Teller. Dann wähl Ja oder Nein.", tr: "Tabakları say. Sonra Evet ya da Hayır'ı seç." }, // NEW
  helpDecide: {
    de: "Ich habe das letzte Guetzli auf Papas Teller gelegt. Klick auf jeden Teller, dann zählen wir zusammen. Haben alle gleich viele? Dann wähl Ja oder Nein.",
    tr: "Son kurabiyeyi babanın tabağına koydum. Her tabağa tıkla, birlikte sayalım. Herkeste eşit mi var? Sonra Evet ya da Hayır'ı seç.",
  }, // NEW
  helpWhy: {
    de: "Lies die Karten unten. Welcher Grund stimmt? Klick auf eine Karte. Du darfst auch auf die Teller klicken und zählen.",
    tr: "Aşağıdaki kartları oku. Hangi sebep doğru? Bir karta tıkla. Tabaklara tıklayıp sayabilirsin de.",
  }, // NEW
  hRows: { de: "Klick auf «Reihen zählen».", tr: "«Sıraları say» düğmesine tıkla." }, // NEW
  helpIdea: {
    de: "Das sind die 12 Guetzli von vorher, Teller unter Teller. Klick auf den Knopf «Reihen zählen». Dann zähle ich Reihe für Reihe mit dir.",
    tr: "Bunlar önceki 12 kurabiye, tabak tabak alt alta. «Sıraları say» düğmesine tıkla. Sonra seninle sıra sıra sayarım.",
  }, // NEW
  hChoose: { de: "Wähl: noch ein Beispiel oder selber üben.", tr: "Seç: bir örnek daha ya da kendin dene." }, // NEW
  helpChoose: {
    de: "Du darfst wählen. «Noch ein Beispiel» zeigt dir eine neue Geschichte. Mit «Nochmal» übst du selber.",
    tr: "Sen seçebilirsin. «Bir örnek daha» sana yeni bir hikâye gösterir. «Bir daha» ile kendin denersin.",
  }, // NEW

  // Two shorter worked examples.
  ex: {
    marbles: {
      intro: {
        de: "Ein Geburtstag! Mama hat 20 Murmeln für 5 Kinder. Jedes Kind soll gleich viele bekommen. Teil sie aus, Runde für Runde.",
        tr: "Bir doğum günü! Annenin 5 çocuk için 20 bilyesi var. Her çocuk eşit sayıda almalı. Tur tur dağıt.",
      }, // NEW
      btn: { de: "Eine Runde austeilen", tr: "Bir tur dağıt" }, // NEW
      do: {
        de: "Klick auf «Eine Runde austeilen». Dann bekommt jedes Kind eine Murmel.",
        tr: "«Bir tur dağıt» düğmesine tıkla. O zaman her çocuk bir bilye alır.",
      }, // NEW
      hint: { de: "Klick auf «Eine Runde austeilen».", tr: "«Bir tur dağıt» düğmesine tıkla." }, // NEW
      help: {
        de: "Die Murmeln liegen oben. Klick auf den Knopf «Eine Runde austeilen». Dann bekommt jedes Kind eine Murmel, bis alle verteilt sind.",
        tr: "Bilyeler yukarıda. «Bir tur dağıt» düğmesine tıkla. O zaman her çocuk bir bilye alır, hepsi dağıtılana kadar.",
      }, // NEW
      done: {
        de: "Jedes Kind hat 4 Murmeln. 20 geteilt durch 5 gibt 4, weil 5 mal 4 gleich 20 ist. Hast du es gehört? 5, 10, 15, 20: Wir haben in Fünferschritten gezählt.",
        tr: "Her çocukta 4 bilye var. 20 bölü 5, 4 eder, çünkü 5 kere 4, 20 eder. Duydun mu? 5, 10, 15, 20: Beşer beşer saydık.",
      }, // NEW
      pile: (n: number): Bi => ({ de: `${n} ${one(n, "Murmel", "Murmeln")}`, tr: `${n} bilye` }), // NEW
      kid: (i: number, n: number): Bi => ({ de: `Kind ${i}: ${n} ${one(n, "Murmel", "Murmeln")}`, tr: `${i}. çocuk: ${n} bilye` }), // NEW
    },
    eggs: {
      intro: {
        de: "Opa holt 17 Eier vom Bauernhof. In eine Schachtel passen 6. Wie viele Schachteln werden voll?",
        tr: "Deden çiftlikten 17 yumurta aldı. Bir kutuya 6 tane sığıyor. Kaç kutu dolar?",
      }, // NEW
      btn: { de: "Eine Schachtel füllen", tr: "Bir kutu doldur" }, // NEW
      do: {
        de: "Klick auf «Eine Schachtel füllen». Dann zählen wir die Eier in die Schachtel.",
        tr: "«Bir kutu doldur» düğmesine tıkla. Sonra yumurtaları sayarak kutuya koyarız.",
      }, // NEW
      hint: { de: "Klick auf «Eine Schachtel füllen».", tr: "«Bir kutu doldur» düğmesine tıkla." }, // NEW
      help: {
        de: "Die Eier liegen oben. Klick auf den Knopf «Eine Schachtel füllen». In jede Schachtel kommen 6 Eier. Mach weiter, solange die Eier für eine ganze Schachtel reichen.",
        tr: "Yumurtalar yukarıda. «Bir kutu doldur» düğmesine tıkla. Her kutuya 6 yumurta girer. Yumurtalar bir kutuya yettiği sürece devam et.",
      }, // NEW
      again: { de: "Noch eine Schachtel? Klick nochmal.", tr: "Bir kutu daha mı? Bir daha tıkla." }, // NEW
      full: { de: "Eine Schachtel ist voll!", tr: "Bir kutu doldu!" }, // NEW
      done: {
        de: "Nur noch 5 Eier. Für eine ganze Schachtel braucht es 6. 17 Eier: 2 volle Schachteln, und 5 bleiben übrig. 2 mal 6 ist 12, und 5 dazu gibt 17.",
        tr: "Sadece 5 yumurta kaldı. Tam bir kutu için 6 tane gerekir. 17 yumurta: 2 dolu kutu ve 5 tane artıyor. 2 kere 6, 12 eder. 5 de eklenince 17 olur.",
      }, // NEW
      pile: (n: number): Bi => ({ de: `${n} ${one(n, "Ei", "Eier")}`, tr: `${n} yumurta` }), // NEW
      box: (i: number, n: number): Bi => ({ de: `Schachtel ${i}: ${n} ${one(n, "Ei", "Eier")}`, tr: `${i}. kutu: ${n} yumurta` }), // NEW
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
    de: `${left * 10} Guetzli in Packs: Das sind weniger Packs als Teller. Die öffnen wir.`,
    tr: `Paketlerde ${left * 10} kurabiye kaldı: Paket sayısı tabak sayısından az. Onları açalım.`,
  }), // NEW
  tensFew: (tens: number, g: number): Bi => ({
    de: `Nur ${tens} ${one(tens, "Zehnerpack", "Zehnerpacks")} für ${g} Teller: weniger Packs als Teller. Die öffnen wir.`,
    tr: `${g} tabak için sadece ${tens} onluk paket var: Paket sayısı tabak sayısından az. Onları açalım.`,
  }), // NEW
  openBtn: { de: "Packs öffnen", tr: "Paketleri aç" }, // NEW
  opened: (ones: number): Bi => ({
    de: `Jetzt ${one(ones, "liegt", "liegen")} ${ones} ${one(ones, "einzelnes", "einzelne")} Guetzli da. Wir machen Runde für Runde weiter.`,
    tr: `Şimdi ${ones} tane tek kurabiye var. Tur tur devam edelim.`,
  }), // NEW
  roundBtn: { de: "Eine Runde austeilen", tr: "Bir tur dağıt" }, // NEW
  roundHint: { de: "Bei jeder Runde bekommt jeder Teller eins.", tr: "Her turda her tabağa bir tane gider." }, // NEW
  pDone: (q: number, r: number, hit: boolean): Bi => ({
    de: `${hit ? "Genau wie du gedacht hast! " : ""}Jeder Teller hat ${q}.${r > 0 ? ` ${r} ${one(r, "bleibt", "bleiben")} übrig: Das ist der Rest.` : " Der Rest ist 0."}`,
    tr: `${hit ? "Tam düşündüğün gibi! " : ""}Her tabakta ${q} tane var.${r > 0 ? ` ${r} tane arttı: İşte bu kalan.` : " Kalan 0."}`,
  }), // NEW
  pMul: (g: number, q: number, r: number): Bi =>
    r === 0
      ? { de: `${g} mal ${q} ist ${g * q}.`, tr: `${g} kere ${q}, ${g * q} eder.` }
      : {
          de: `${g} mal ${q} ist ${g * q}, und ${r} dazu gibt ${g * q + r}.`,
          tr: `${g} kere ${q}, ${g * q} eder. Üstüne ${r} eklenince ${g * q + r} olur.`,
        }, // NEW
  pMore: {
    de: "Noch eine Runde? Klick auf «Nochmal». Oder auf «Steiler», das ist schwerer.",
    tr: "Bir tur daha ister misin? «Bir daha» düğmesine tıkla. Ya da «Daha zor» düğmesine tıkla, o zaman zorlaşır.",
  }, // NEW
  pPick: { de: "Klick auf eine Zahl.", tr: "Bir sayıya tıkla." }, // NEW
  hPGuess: { de: "Klick auf die Zahl, die du für richtig hältst.", tr: "Sence doğru olan sayıya tıkla." }, // NEW
  helpPGuess: {
    de: "Schau die Guetzli oben an und die Teller darunter. Wie viele bekommt jeder Teller? Klick auf eine Zahl. Du darfst raten.",
    tr: "Yukarıdaki kurabiyelere ve altındaki tabaklara bak. Her tabağa kaç tane düşer? Bir sayıya tıkla. Tahmin edebilirsin.",
  }, // NEW
  pDoTens: { de: "Klick auf «Zehnerpacks austeilen».", tr: "«Onluk paketleri dağıt» düğmesine tıkla." }, // NEW
  helpTens: {
    de: "Oben liegen Zehnerpacks. In jedem Pack sind 10 Guetzli. Klick auf «Zehnerpacks austeilen». Dann bekommt jeder Teller gleich viele Packs.",
    tr: "Yukarıda onluk paketler var. Her pakette 10 kurabiye var. «Onluk paketleri dağıt» düğmesine tıkla. O zaman her tabak eşit sayıda paket alır.",
  }, // NEW
  pDoOpen: { de: "Klick auf «Packs öffnen».", tr: "«Paketleri aç» düğmesine tıkla." }, // NEW
  helpOpen: {
    de: "Oben sind weniger Packs als Teller. Klick auf «Packs öffnen». Dann werden sie zu einzelnen Guetzli, und wir teilen weiter aus.",
    tr: "Yukarıdaki paketler tabaklardan az. «Paketleri aç» düğmesine tıkla. O zaman tek tek kurabiye olurlar ve dağıtmaya devam ederiz.",
  }, // NEW
  pDoRound: { de: "Klick auf «Eine Runde austeilen».", tr: "«Bir tur dağıt» düğmesine tıkla." }, // NEW
  helpRound: {
    de: "Klick auf «Eine Runde austeilen». Bei jeder Runde bekommt jeder Teller ein Guetzli. Mach weiter, solange es für jeden Teller eins gibt.",
    tr: "«Bir tur dağıt» düğmesine tıkla. Her turda her tabağa bir kurabiye gider. Her tabağa bir tane düştüğü sürece devam et.",
  }, // NEW
  hPDone: { de: "Wähl: «Nochmal», «Steiler» oder «Noch ein Beispiel».", tr: "Seç: «Bir daha», «Daha zor» ya da «Bir örnek daha»." }, // NEW
  helpPDone: {
    de: "Du darfst wählen. «Nochmal» bringt neue Guetzli. Mit «Steiler» wird es schwieriger. «Noch ein Beispiel» zeigt eine Geschichte.",
    tr: "Sen seçebilirsin. «Bir daha» yeni kurabiyeler getirir. «Daha zor» ile sayılar zorlaşır. «Bir örnek daha» bir hikâye gösterir.",
  }, // NEW
  pPile: (n: number): Bi => ({ de: `${n} Guetzli ${one(n, "wartet", "warten")}`, tr: `${n} kurabiye bekliyor` }), // NEW
  pPlate: (i: number, n: number): Bi => ({ de: `Teller ${i}: ${n} Guetzli`, tr: `${i}. tabak: ${n} kurabiye` }), // NEW
};
