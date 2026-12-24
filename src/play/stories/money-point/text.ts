// Story "money-point" (B01 Franken und Rappen / Lira ve kuruş): 100 Rappen make a Franken, so the two digits after the
// point are Rappen. Every line is a NEW draft (script-B01.md, revision 2, with plan Ruling R5 for the Turkish prices);
// the Turkish needs the native reader (script section 7). Spoken lines name no "Fr.", "TL" or symbol.
// The WHY cards sit at the top level (whyA, whyB, whyC) so `npm run text:check` can run its card rule on them.
import { money, moneyWords } from "../../kit/money-math.ts";
import type { Bi } from "../../kit/types.ts";

/** "3 Franken und 5 Rappen" / "13 lira 5 kuruş": labels only. */
function both(minor: number): Bi {
  const major = Math.floor(minor / 100);
  const rest = minor % 100;
  if (major === 0 || rest === 0) return { de: moneyWords("de", minor), tr: moneyWords("tr", minor) };
  return { de: `${major} Franken und ${rest} Rappen`, tr: `${major} lira ${rest} kuruş` };
}

export const T = {
  title: { de: "Franken und Rappen", tr: "Lira ve kuruş" }, // NEW

  // b01.6 cards (right: a). All three open with "Weil" / "Çünkü"; c is the misconception behind 2.05 against 2.50.
  whyA: {
    de: "Weil gleich nach dem Punkt die Zehnräppler zählen: 5 davon sind 50 Rappen.",
    tr: "Çünkü virgülden hemen sonra 10 kuruşluklar sayılır: 5 tanesi 50 kuruş eder.",
  }, // NEW
  whyB: {
    de: "Weil ein Becher Sirup sicher mehr als 3 Franken und 5 Rappen kostet.",
    tr: "Çünkü bir bardak limonata kesin 13 lira 5 kuruştan fazla tutar.",
  }, // NEW
  whyC: {
    de: "Weil eine Null immer null ist, ganz gleich, an welcher Stelle sie steht.",
    tr: "Çünkü sıfır, hangi basamakta durursa dursun, hep sıfır değerindedir.",
  }, // NEW

  intro: {
    intro: {
      de: "Miau! Schau mal, ich bin in der Bäckerei. Ich möchte ein Gipfeli. Auf dem Preisschild steht 1, ein Punkt, dann 5 und 0.",
      tr: "Miyav! Şuna bak, büfedeyim. Küçük bir şişe su alacağım. Etikette 17, bir virgül, sonra 5 ve 0 var.",
    }, // NEW
    wonder: { de: "Was heisst das wohl? Finden wir es zusammen heraus!", tr: "Bu ne demek acaba? Hadi birlikte bulalım!" }, // NEW
    help: {
      de: "Auf dem Preisschild steht, was das Gipfeli kostet. Klick auf Los geht's, dann fangen wir an.",
      tr: "Etikette suyun fiyatı yazıyor. Hadi başlayalım'a tıkla, sonra başlıyoruz.",
    }, // NEW
  },

  pay: {
    scene: {
      de: "Ich lege das Geld auf die Theke. Links ist die Frankenschale, rechts die Rappenschale. Unter jeder Schale steht, wie viel drin ist. Mach es passend zum Preisschild.",
      tr: "Parayı tezgâha koyuyorum. Solda lira kabı, sağda kuruş kabı var. Her kabın altında içindeki para yazıyor. Etiketle aynı olsun.",
    }, // NEW
    hint: { de: "Leg Münzen in die Schalen, bis es zum Preisschild passt.", tr: "Paraları kaplara koy, etiketle aynı olsun." }, // NEW
    help: {
      de: "Zieh eine Münze in eine Schale. Oder tipp zuerst auf die Münze, dann auf die Schale. Franken kommen nach links, Rappen nach rechts. Tippst du eine Münze in der Schale an, kommt sie zurück.",
      tr: "Bir parayı kaba sürükle. Ya da önce paraya, sonra kaba dokun. Liralar sola, kuruşlar sağa gider. Kaptaki bir paraya dokunursan geri gelir.",
    }, // NEW
    toRappen: {
      de: "Hmm, das ist eine Rappenmünze. Sie gehört in die Rappenschale.",
      tr: "Hmm, bu bir kuruş parası. Onu kuruş kabına koyalım.",
    }, // NEW
    half: {
      de: "Hmm, auf dieser Münze steht ein halber Franken. Das sind 50 Rappen. Sie gehört in die Rappenschale.",
      tr: "Hmm, bu 50 kuruş. Yarım lira eder. Onu kuruş kabına koyalım.",
    }, // NEW
    toFranken: {
      de: "Hmm, das ist eine Frankenmünze. Sie gehört in die Frankenschale.",
      tr: "Hmm, bu bir lira parası. Onu lira kabına koyalım.",
    }, // NEW
    over: {
      de: "Hmm, vergleich die Schalen mit dem Preisschild. Tipp eine Münze in der Schale an, dann kommt sie zurück.",
      tr: "Hmm, kapları etiketle karşılaştır. Kaptaki bir paraya dokun, geri gelir.",
    }, // NEW
    right: {
      de: "Schnurr! Unter den Schalen steht 1 und 50. Genau wie auf dem Preisschild!",
      tr: "Mır mır! Kapların altında 17 ve 50 yazıyor. Tıpkı etiketteki gibi!",
    }, // NEW
    see: {
      de: "Vor dem Punkt stehen die Franken. Nach dem Punkt stehen die Rappen.",
      tr: "Virgülden önce liralar yazılır. Virgülden sonra kuruşlar yazılır.",
    }, // NEW
  },

  ten: {
    scene: {
      de: "Schau, mein Kässeli! Ich habe lauter Zehnräppler gespart. Leg sie alle in die Rappenschale.",
      tr: "Bak, kumbaram! Hep 10 kuruşluk biriktirdim. Hepsini kuruş kabına koy.",
    }, // NEW
    hint: { de: "Leg alle Zehnräppler in die Rappenschale.", tr: "Bütün 10 kuruşlukları kuruş kabına koy." }, // NEW
    help: {
      de: "Zieh die Zehnräppler aus dem Kässeli in die Rappenschale. Oder tipp sie an. Unter der Schale siehst du, wie viele Rappen es sind.",
      tr: "10 kuruşlukları kumbaradan kuruş kabına sürükle. Ya da üstlerine dokun. Kabın altında kaç kuruş olduğunu görürsün.",
    }, // NEW
    ask: {
      de: "Hundert Rappen! Die Bäckerin tauscht sie mir gegen ein einziges Stück Geld. Welches wohl?",
      tr: "Yüz kuruş! Büfeci bunları bana tek bir parayla değiştiriyor. Hangisiyle acaba?",
    }, // NEW
    choiceHint: { de: "Tipp auf das Geld, das gleich viel wert ist.", tr: "Aynı değerdeki paraya dokun." }, // NEW
    askHelp: {
      de: "In der Schale liegen hundert Rappen. Unten sind drei Stücke Geld. Welches ist gleich viel wert? Tipp es an.",
      tr: "Kapta yüz kuruş var. Aşağıda üç para var. Hangisi aynı değerde? Ona dokun.",
    }, // NEW
    right: {
      de: "Schnurr! Zehn Zehnräppler sind hundert Rappen. Und hundert Rappen sind ein Franken!",
      tr: "Mır mır! On tane 10 kuruşluk yüz kuruş eder. Yüz kuruş da bir lira eder!",
    }, // NEW
    tag: {
      de: "Auf dem Preisschild sieht das so aus: eine 1, ein Punkt und zwei Nullen.",
      tr: "Etikette de böyle görünür: 1, virgül ve iki sıfır.",
    }, // NEW
    gentle: {
      10: {
        de: "Hmm, zählen wir zusammen. 10 Rappen sind ein Zehnräppler. In der Schale liegen zehn.",
        tr: "Hmm, birlikte sayalım. 10 kuruş, bir tane 10 kuruşluk eder. Kapta on tane var.",
      }, // NEW
      50: {
        de: "Hmm, zählen wir zusammen. 50 Rappen sind fünf Zehnräppler. In der Schale liegen zehn.",
        tr: "Hmm, birlikte sayalım. 50 kuruş, beş tane 10 kuruşluk eder. Kapta on tane var.",
      }, // NEW
      500: {
        de: "Hmm, zählen wir zusammen. 5 Franken sind fünfzig Zehnräppler. In der Schale liegen zehn.",
        tr: "Hmm, birlikte sayalım. 5 lira, elli tane 10 kuruşluk eder. Kapta on tane var.",
      }, // NEW
      1000: {
        de: "Hmm, zählen wir zusammen. 10 Franken sind hundert Zehnräppler. In der Schale liegen zehn.",
        tr: "Hmm, birlikte sayalım. 10 lira, yüz tane 10 kuruşluk eder. Kapta on tane var.",
      }, // NEW
    },
  },

  tags: {
    scene: {
      de: "In der Papeterie sind drei Preisschilder heruntergefallen. Auf jedem Teller liegt das Geld für eine Sache. Leg jedes Schild zu seinem Teller.",
      tr: "Kırtasiyede üç etiket yere düşmüş. Her tabakta bir şeyin parası var. Her etiketi kendi tabağına koy.",
    }, // NEW
    hint: { de: "Leg jedes Preisschild zu seinem Teller.", tr: "Her etiketi kendi tabağına koy." }, // NEW
    help: {
      de: "Zähl die Franken und die Rappen auf einem Teller. Such das Schild mit den gleichen Ziffern. Zieh es auf den Teller, oder tipp zuerst auf das Schild, dann auf den Teller.",
      tr: "Bir tabaktaki lirayı ve kuruşu say. Aynı rakamlı etiketi bul. Onu tabağa sürükle ya da önce etikete, sonra tabağa dokun.",
    }, // NEW
    gentle: {
      de: "Hmm, zähl die Rappen auf diesem Teller. Passen sie zu den Ziffern nach dem Punkt?",
      tr: "Hmm, bu tabaktaki kuruşları say. Virgülden sonraki rakamlara uyuyor mu?",
    }, // NEW
    right: { de: "Schnurr! Alle Schilder liegen beim richtigen Teller.", tr: "Mır mır! Bütün etiketler doğru tabakta." }, // NEW
    zero: {
      de: "Schau die Null an. Bei 5 Rappen steht sie vor der 5. Bei 50 Rappen steht sie hinter der 5.",
      tr: "Sıfıra bak. 5 kuruşta sıfır beşin önünde. 50 kuruşta sıfır beşin arkasında.",
    }, // NEW
    two: { de: "Auf dem Preisschild stehen nach dem Punkt zwei Ziffern.", tr: "Etikette virgülden sonra iki rakam yazılır." }, // NEW
  },

  claim: {
    scene: {
      de: "Jetzt habe ich einen Sirupstand! Das Schild habe ich selbst geschrieben. Darauf steht 3 Punkt 5.",
      tr: "Artık bir limonata tezgâhım var! Tabelayı kendim yazdım. Üstünde 13 virgül 5 yazıyor.",
    }, // NEW
    claim: { de: "Das heisst 3 Franken und 5 Rappen. Stimmt doch, oder?", tr: "Bu, 13 lira 5 kuruş demek. Sence doğru mu?" }, // NEW
    yes: { de: "Ja, 5 Rappen", tr: "Evet, 5 kuruş" }, // NEW
    no: { de: "Nein, 50 Rappen", tr: "Hayır, 50 kuruş" }, // NEW neg-ok: answer to KI-tty's claim
    hint: { de: "Stimmt das? Klick auf deine Antwort.", tr: "Doğru mu? Cevabına tıkla." }, // NEW
    help: {
      de: "Auf meinem Schild steht 3 Punkt 5. Ich sage: 3 Franken und 5 Rappen. Was meinst du? Klick auf eine der zwei Antworten.",
      tr: "Tabelamda 13 virgül 5 yazıyor. Ben 13 lira 5 kuruş diyorum. Sen ne dersin? İki cevaptan birine tıkla.",
    }, // NEW
    check: {
      de: "Prüfen wir es! Hier sind zwei Schilder aus der Bäckerei. Welches sagt dasselbe wie mein Schild?",
      tr: "Hadi kontrol edelim! İşte büfeden iki etiket. Hangisi benim tabelamla aynı şeyi söylüyor?",
    }, // NEW
    checkHint: { de: "Tipp auf das Schild, das dasselbe sagt.", tr: "Aynı şeyi söyleyen etikete dokun." }, // NEW
    checkHelp: {
      de: "Schau, wo die 5 auf meinem Schild steht: gleich nach dem Punkt. Bei welchem Schild steht sie auch dort? Tipp es an.",
      tr: "Tabelamda beş nerede duruyor, bak: virgülden hemen sonra. Hangi etikette de aynı yerde? Ona dokun.",
    }, // NEW
    checkGentle: {
      de: "Hmm, schauen wir noch einmal hin. Bei meinem Schild steht die 5 gleich nach dem Punkt. Und hier?",
      tr: "Hmm, bir daha bakalım. Tabelamda beş virgülden hemen sonra. Peki burada?",
    }, // NEW
    oops: {
      de: "Oh! Mein Schild ist wie das Schild mit der Null hinten. Das sind 3 Franken und 50 Rappen.",
      tr: "Aa! Tabelam, sonunda sıfır olan etiket gibi. Yani 13 lira 50 kuruş.",
    }, // NEW
    thanks: { de: "Da habe ich mich vertan. Danke!", tr: "Yanılmışım. Teşekkürler!" }, // NEW
    together: { de: "Jetzt wissen wir es, weil wir es geprüft haben.", tr: "Kontrol ettiğimiz için artık biliyoruz." }, // NEW
    fix: {
      de: "Ich schreibe mein Schild neu, mit zwei Ziffern nach dem Punkt.",
      tr: "Tabelamı yeniden yazıyorum, virgülden sonra iki rakamla.",
    }, // NEW
  },

  why: {
    ask: { de: "Warum ist 3 Punkt 5 dasselbe wie 3 Punkt 5 0? Wähl einen Grund.", tr: "13 virgül 5 neden 13 virgül 5 0 ile aynı? Bir sebep seç." }, // NEW
    hint: { de: "Lies die Karten und wähl einen Grund.", tr: "Kartları oku ve bir sebep seç." }, // NEW
    help: {
      de: "Lies die drei Karten. Such den Grund, der stimmt, und klick auf seine Karte.",
      tr: "Üç kartı oku. Doğru sebebi bul ve kartına tıkla.",
    }, // NEW
    right: {
      de: "Schnurr! Genau. Gleich nach dem Punkt kommen die Zehnräppler, dann die einzelnen Rappen.",
      tr: "Mır mır! Bildin. Virgülden hemen sonra 10 kuruşluklar, sonra tek tek kuruşlar gelir.",
    }, // NEW
    gentleB: {
      de: "Hmm, mein Sirup darf kosten, was ich will. Es ist mein Stand! Schau, wo die 5 steht.",
      tr: "Hmm, limonatam istediğim fiyatta olabilir. Tezgâh benim! Beşin nerede durduğuna bak.",
    }, // NEW
    gentleC: {
      de: "Hmm, denk an die Papeterie: 2 Franken 5 und 2 Franken 50. Dort zählt, wo die Null steht. Schau, wo die 5 steht.",
      tr: "Hmm, kırtasiyeyi hatırla: 22 lira 5 kuruş ve 22 lira 50 kuruş. Orada sıfırın yeri önemli. Beşin nerede durduğuna bak.",
    }, // NEW
    whyOnce: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  },

  idea: {
    idea: {
      de: "Hundert Rappen sind ein Franken. Vor dem Punkt stehen die Franken. Nach dem Punkt stehen die Rappen, mit zwei Ziffern.",
      tr: "Yüz kuruş bir lira eder. Virgülden önce liralar yazılır. Virgülden sonra kuruşlar yazılır, iki rakamla.",
    }, // NEW
    say: {
      de: "Man sagt es so: 3 Franken 50. Oder: 3 Franken und 50 Rappen.",
      tr: "Şöyle söylenir: 13 lira 50 kuruş. Ya da: on üç buçuk lira.",
    }, // NEW
    useful: {
      de: "Das hilft dir in der Bäckerei und am Kiosk. Jetzt kannst du jedes Preisschild lesen.",
      tr: "Bu, fırında ve büfede işine yarar. Artık her etiketi okuyabilirsin.",
    }, // NEW
    hint: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    help: {
      de: "Du weisst jetzt: Hundert Rappen sind ein Franken, und nach dem Punkt stehen die Rappen. Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.",
      tr: "Artık biliyorsun: Yüz kuruş bir lira eder, virgülden sonra kuruşlar yazılır. Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla.",
    }, // NEW
    more: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  },

  examples: {
    ex1Scene: {
      de: "Papa kauft ein Gipfeli und ein Weggli. Auf den Tellern liegt das Geld dafür. Was kostet alles zusammen? Tipp auf ein Preisschild.",
      tr: "Baba bir poğaça ve bir ayran alıyor. Tabaklarda onların parası var. Toplam ne kadar tutar? Bir etikete dokun.",
    }, // NEW
    pickHint: { de: "Tipp auf ein Preisschild.", tr: "Bir etikete dokun." }, // NEW
    ex1Help: {
      de: "Auf zwei Tellern liegt Geld. Was kostet alles zusammen? Tipp auf ein Preisschild. Dann prüfen wir es auf der Theke.",
      tr: "İki tabakta para var. Toplam ne kadar tutar? Bir etikete dokun. Sonra tezgâhta kontrol ederiz.",
    }, // NEW
    pour: { de: "Prüfen wir es! Zieh beide Teller auf die Theke.", tr: "Hadi kontrol edelim! İki tabağı da tezgâha sürükle." }, // NEW
    pourHint: { de: "Zieh beide Teller auf die Theke.", tr: "İki tabağı da tezgâha sürükle." }, // NEW
    ex1Right: { de: "Schnurr! Genau. Aus hundert Rappen ist ein Franken geworden.", tr: "Mır mır! Bildin. Yüz kuruş bir lira oldu." }, // NEW
    look: { de: "Hmm, schau unter die Schalen. Welches Preisschild passt dazu?", tr: "Hmm, kapların altına bak. Hangi etiket uyuyor?" }, // NEW
    ex2Scene: {
      de: "Mein Kässeli zeigt, wie viele Rappen drin sind. Welches Preisschild sagt dasselbe? Tipp darauf.",
      tr: "Kumbaram içinde kaç kuruş olduğunu gösteriyor. Hangi etiket aynı şeyi söylüyor? Ona dokun.",
    }, // NEW
    ex2Help: {
      de: "Auf dem Kässeli steht, wie viele Rappen drin sind. Tipp auf das Preisschild, das gleich viel sagt. Dann tauschen wir und prüfen.",
      tr: "Kumbaranın üstünde kaç kuruş olduğu yazıyor. Aynı parayı söyleyen etikete dokun. Sonra değiştirip kontrol ederiz.",
    }, // NEW
    ex2Check: {
      de: "Prüfen wir es! Die Bäckerin tauscht je hundert Rappen gegen einen Franken.",
      tr: "Hadi kontrol edelim! Büfeci her yüz kuruşu bir lirayla değiştiriyor.",
    }, // NEW
    ex2Right: {
      de: "Schnurr! 7 Franken, und 5 Rappen bleiben übrig. Die stehen nach dem Punkt, mit einer Null davor.",
      tr: "Mır mır! 7 lira oldu, 5 kuruş kaldı. Kuruşlar virgülden sonra yazılır, önünde bir sıfırla.",
    }, // NEW
    done: {
      de: "Fertig! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.",
      tr: "Bitti! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla.",
    }, // NEW
    doneLast: { de: "Fertig! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  },

  practice: {
    swap: { de: "Hundert Rappen! Die tausche ich gegen einen Franken.", tr: "Yüz kuruş! Onları bir lirayla değiştiriyorum." }, // NEW
    pay: { de: "Neues Preisschild! Leg genau so viel Geld in die Schalen.", tr: "Yeni etiket! Kaplara tam o kadar para koy." }, // NEW
    payHelp: {
      de: "Oben ist das Preisschild. Franken kommen in die linke Schale, Rappen in die rechte. Unter den Schalen steht, wie viel drin ist. Tippst du eine Münze in der Schale an, kommt sie zurück.",
      tr: "Yukarıda etiket var. Liralar sol kaba, kuruşlar sağ kaba gider. Kapların altında ne kadar olduğu yazıyor. Kaptaki bir paraya dokunursan geri gelir.",
    }, // NEW
    paid: { de: "Schnurr! Die Schalen passen genau zum Preisschild.", tr: "Mır mır! Kaplar etiketle tam aynı." }, // NEW
    claim: {
      de: "Ich habe ein Schild geschrieben. Auf der Karte steht, was es heisst. Stimmt das?",
      tr: "Bir tabela yazdım. Kartta ne demek olduğu yazıyor. Doğru mu?",
    }, // NEW
    yes: { de: "Ja, das stimmt", tr: "Evet, doğru" }, // NEW
    no: { de: "Nein, es ist anders", tr: "Hayır, farklı" }, // NEW neg-ok: answer to KI-tty's claim
    claimHint: { de: "Stimmt das? Klick auf Ja oder Nein.", tr: "Doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
    claimHelp: {
      de: "Oben ist mein Schild, daneben meine Karte. Sagen beide gleich viel Geld? Klick auf Ja oder Nein. Dann prüfst du es auf der Theke.",
      tr: "Yukarıda tabelam, yanında kartım var. İkisi aynı parayı mı söylüyor? Evet'e ya da Hayır'a tıkla. Sonra tezgâhta kontrol edersin.",
    }, // NEW
    look5: { de: "Schau, mein Schild neben zwei Preisschildern. Wo steht die 5?", tr: "Bak, tabelam iki etiketin yanında. Beş nerede duruyor?" }, // NEW
    checkIt: { de: "Prüfen wir es! Leg das Geld für mein Schild in die Schalen.", tr: "Hadi kontrol edelim! Tabelamdaki parayı kaplara koy." }, // NEW
    lookFive: { de: "Hmm, vergleich die Schalen mit meinem Schild. Wo steht die 5?", tr: "Hmm, kapları tabelamla karşılaştır. Beş nerede duruyor?" }, // NEW
    cardRight: {
      de: "Schau, die Schalen und meine Karte sagen dasselbe. Diesmal stimmt es!",
      tr: "Bak, kaplar ve kartım aynı şeyi söylüyor. Bu sefer doğru!",
    }, // NEW
    cardOops: {
      de: "Oh! Die Schalen sagen etwas anderes als meine Karte. Da habe ich mich vertan. Danke!",
      tr: "Aa! Kaplar kartımdan farklı bir şey söylüyor. Yanılmışım. Teşekkürler!",
    }, // NEW
    doneHint: { de: "Nochmal oder Steiler? Du wählst.", tr: "Bir daha mı, daha zor mu? Sen seç." }, // NEW
    doneHelp: { de: "Fertig! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
    basket: {
      de: "Zwei Sachen auf den Tellern! Was kostet alles zusammen? Tipp auf ein Preisschild.",
      tr: "Tabaklarda iki şeyin parası var! Toplam ne kadar tutar? Bir etikete dokun.",
    }, // NEW
    pair: {
      de: "Ich finde, diese zwei Preisschilder sagen gleich viel. Was meinst du?",
      tr: "Bence bu iki etiket aynı parayı söylüyor. Sen ne dersin?",
    }, // NEW
    pairHelp: {
      de: "Oben sind zwei Preisschilder. Sagen sie gleich viel Geld? Klick auf gleich oder anders. Dann legst du das Geld für beide nacheinander auf die Theke.",
      tr: "Yukarıda iki etiket var. Aynı parayı mı söylüyorlar? Aynı'ya ya da Farklı'ya tıkla. Sonra ikisinin parasını sırayla tezgâha koyarsın.",
    }, // NEW
    pairCheck: {
      de: "Prüfen wir es! Leg das Geld für das erste Schild auf die Theke.",
      tr: "Hadi kontrol edelim! İlk etiketin parasını tezgâha koy.",
    }, // NEW
    pairSecond: { de: "Jetzt das Geld für das zweite Schild.", tr: "Şimdi ikinci etiketin parası." }, // NEW
    pairSame: { de: "Auf beiden Zetteln steht gleich viel Geld. Diesmal stimmt es!", tr: "İki fişte de aynı para yazıyor. Bu sefer doğru!" }, // NEW
    pairDiff: {
      de: "Oh! Ein Zettel zeigt mehr Geld. Da habe ich mich vertan. Danke!",
      tr: "Aa! Bir fişte daha çok para var. Yanılmışım. Teşekkürler!",
    }, // NEW
    piggyRight: {
      de: "Schnurr! Je hundert Rappen sind ein Franken. Der Rest steht nach dem Punkt.",
      tr: "Mır mır! Her yüz kuruş bir lira eder. Kalan virgülden sonra yazılır.",
    }, // NEW
    fewest: { de: "Bezahl diesen Preis mit so wenigen Münzen wie möglich.", tr: "Bu fiyatı olabildiğince az parayla öde." }, // NEW
    fewestMore: {
      de: "Der Preis stimmt! Passen ein paar Münzen zusammen in eine grössere?",
      tr: "Fiyat tuttu! Birkaç para birleşip daha büyük bir para olur mu?",
    }, // NEW
    fewestDone: { de: "Genau, und mit ganz wenigen Münzen!", tr: "Tam tuttu, hem de çok az parayla!" }, // NEW
    fewestHelp: {
      de: "Nimm zuerst die grösste Münze, die noch passt. Dann wieder. Tippst du eine Münze in der Schale an, kommt sie zurück.",
      tr: "Önce hâlâ sığan en büyük parayı al. Sonra yine. Kaptaki bir paraya dokunursan geri gelir.",
    }, // NEW
  },

  shared: {
    next: { de: "Fertig! Du hast genau hingeschaut. Klick auf Weiter.", tr: "Bitti! Çok iyi baktın. Devam'a tıkla." }, // NEW
    again: { de: "Wähl noch einmal.", tr: "Bir daha seç." }, // NEW
    praise: { de: "Du hast genau hingeschaut!", tr: "Çok iyi baktın!" }, // NEW
  },

  // Labels: shown or read by screen readers, never spoken. Amounts come from money-math, never typed.
  label: {
    purse: { de: "Portemonnaie von KI-tty", tr: "KI-tty'nin cüzdanı" }, // NEW
    counter: { de: "Theke", tr: "Tezgâh" }, // NEW
    kasse: { de: "Kasse", tr: "Kasa" }, // NEW
    tags: { de: "Preisschilder", tr: "Etiketler" }, // NEW
    plates: { de: "Teller", tr: "Tabaklar" }, // NEW
    piggyBox: { de: "Kässeli von KI-tty", tr: "KI-tty'nin kumbarası" }, // NEW
    theke: { de: "Theke, hier ausleeren", tr: "Tezgâh, buraya boşalt" }, // NEW
    franken: { de: "Franken", tr: "lira" }, // NEW
    rappen: { de: "Rappen", tr: "kuruş" }, // NEW
    piggyShow: (minor: number): Bi => ({ de: `${minor} Rappen`, tr: `${minor} kuruş` }), // NEW
    frankenBowl: (minor: number): Bi => ({ de: `Frankenschale, ${moneyWords("de", minor)}`, tr: `Lira kabı, ${moneyWords("tr", minor)}` }), // NEW
    rappenBowl: (minor: number): Bi => ({ de: `Rappenschale, ${minor} Rappen`, tr: `Kuruş kabı, ${minor} kuruş` }), // NEW
    tag: (de: number, tr: number): Bi => ({ de: `Preisschild: ${money("de", de)}`, tr: `Etiket: ${money("tr", tr)}` }), // NEW
    sign: (shown: Bi): Bi => ({ de: `Schild von KI-tty: ${shown.de}`, tr: `KI-tty'nin tabelası: ${shown.tr}` }), // NEW
    card: (de: number, tr: number): Bi => ({ de: `Karte von KI-tty: ${both(de).de}`, tr: `KI-tty'nin kartı: ${both(tr).tr}` }), // NEW
    slip: (de: number, tr: number): Bi => ({ de: `Zettel: ${moneyWords("de", de)}`, tr: `Fiş: ${moneyWords("tr", tr)}` }), // NEW
    piggy: (minor: number): Bi => ({ de: `Kässeli von KI-tty, ${minor} Rappen`, tr: `KI-tty'nin kumbarası, ${minor} kuruş` }), // NEW
    plate: (de: number, tr: number): Bi => ({ de: `Teller mit ${both(de).de}`, tr: `${both(tr).tr} olan tabak` }), // NEW
  },
} as const;

/** The card's words on screen: "= 3 Franken und 5 Rappen" / "= 13 lira 5 kuruş". */
export const cardWords = (de: number, tr: number): Bi => ({ de: `= ${both(de).de}`, tr: `= ${both(tr).tr}` }); // NEW
