// Story "liquids": KI-tty's party. Mama mixes Sirup (Turkish: limonata); she pours small glasses into the big jug,
// finds 10 dl = 1 l and half a litre = 5 dl, and sees that a tall glass can hold less than a wide bowl. Every line
// here is NEW: a draft without a native-speaker review (ADR-0015). Turkish counts çay bardağı in the normal band and
// meets mL only in steep (D4). Spoken lines never say a symbol ("dl", "l", "½ l"); those are screen text only. The
// verdict pair is KIT.yes / KIT.no (D6).
import type { Bi } from "../../kit/index.ts";
import type { CupId } from "./draws.ts";

/** The containers of the tall claims. Labels for pieces and screen readers, never spoken. */
export const CUP_NAME: Readonly<Record<CupId, Bi>> = {
  tallGlass: { de: "Hohes Glas", tr: "Uzun bardak" }, // NEW
  bowl: { de: "Breite Schale", tr: "Geniş kâse" }, // NEW
  wideBowl: { de: "Breite Schale", tr: "Geniş kâse" }, // NEW
  vase: { de: "Vase", tr: "Vazo" }, // NEW
  cup: { de: "Tasse", tr: "Fincan" }, // NEW
  pitcher: { de: "Hoher Krug", tr: "Uzun sürahi" }, // NEW
  thinBottle: { de: "Schmale Flasche", tr: "İnce şişe" }, // NEW
  jar: { de: "Breites Glas", tr: "Geniş kavanoz" }, // NEW
};

export const T = {
  title: { de: "Sirup für mein Fest", tr: "Partim için limonata" }, // NEW

  intro: {
    intro: { de: "Miau! Heute ist mein Fest. Mama macht Sirup für alle. Auf dem Tisch stehen ein Krug, eine Flasche und viele kleine Gläser.", tr: "Miyav! Bugün benim partim var. Anne herkese limonata yapıyor. Masada bir sürahi, bir şişe ve bir sürü çay bardağı var." }, // NEW
    wonder: { de: "Wie viel passt in den Krug? Finden wir es zusammen heraus!", tr: "Sürahiye ne kadar sığar? Hadi birlikte bulalım!" }, // NEW
    help: { de: "Klick auf Los geht's, dann fangen wir an.", tr: "Hadi başlayalım'a tıkla, sonra başlıyoruz." }, // NEW
  },

  tall: {
    scene: { de: "Schau, hier sind ein hohes Glas und eine breite Schale. Beide sind voll Sirup.", tr: "Bak, burada uzun bir bardak ve geniş bir kâse var. İkisi de limonata dolu." }, // NEW
    claim: { de: "Ich weiss es! Im hohen Glas ist mehr Sirup. Es ist ja viel höher.", tr: "Ben biliyorum! Uzun bardakta daha çok limonata var. Çünkü çok daha uzun." }, // NEW
    tall: { de: "Im Glas ist mehr", tr: "Bardakta daha çok var" }, // NEW
    wide: { de: "In der Schale ist mehr", tr: "Kâsede daha çok var" }, // NEW
    same: { de: "Beide gleich viel", tr: "İkisinde eşit" }, // NEW
    hint: { de: "Was meinst du? Klick auf deine Antwort.", tr: "Sen ne dersin? Cevabına tıkla." }, // NEW
    help: { de: "Ich sage: Im hohen Glas ist mehr, weil es hoch ist. Stimmt das? Klick auf eine der drei Antworten.", tr: "Ben uzun bardakta daha çok var diyorum, çünkü uzun. Doğru mu? Üç cevaptan birine tıkla." }, // NEW
    check: { de: "Prüfen wir es! Leer das Glas in einen Messbecher und die Schale in den anderen.", tr: "Hadi kontrol edelim! Bardağı bir ölçü kabına, kâseyi öbür ölçü kabına boşalt." }, // NEW
    checkHint: { de: "Zieh beide auf einen Messbecher.", tr: "İkisini de bir ölçü kabına sürükle." }, // NEW
    checkHelp: { de: "Zieh das Glas auf einen leeren Messbecher. Oder tipp zuerst auf das Glas, dann auf den Becher. Mach es mit der Schale genauso.", tr: "Bardağı boş bir ölçü kabına sürükle. Ya da önce bardağa, sonra kaba dokun. Kâseyle de aynısını yap." }, // NEW
    other: { de: "In diesem Becher ist schon Sirup. Nimm den anderen.", tr: "Bu kapta zaten limonata var. Öbürünü kullan." }, // NEW
    result: { de: "Oh! Aus der Schale kommen 3 Deziliter, aus dem Glas 2 Deziliter. In der Schale ist mehr. Da habe ich mich vertan!", tr: "Aa! Kâseden gelen limonata 3 çizgiye kadar çıktı, bardaktan gelen 2 çizgiye. Kâsede daha çok var. Yanılmışım!" }, // NEW
    both: { de: "Wir haben beide auf das hohe Glas getippt. Jetzt wissen wir es.", tr: "İkimiz de uzun bardak dedik. Artık biliyoruz." }, // NEW
    learn: { de: "Das Glas ist hoch und schmal. Die Schale ist niedrig und breit. Der Messbecher zeigt, wo mehr drin ist.", tr: "Bardak uzun ve ince. Kâse kısa ve geniş. Hangisinde daha çok olduğunu ölçü kabı gösterir." }, // NEW
  },

  guess: {
    scene: { de: "Jetzt der grosse Krug. Ein kleines Glas fasst 1 Deziliter. Wie viele kleine Gläser passen in den Krug?", tr: "Şimdi büyük sürahi. Sürahiye kaç çay bardağı sığar?" }, // NEW
    claim: { de: "Der Krug ist so gross. Da passen sicher 100 kleine Gläser hinein!", tr: "Sürahi çok büyük. Buna kesin 100 çay bardağı sığar!" }, // NEW
    yes: { de: "Ja, 100 passen", tr: "Evet, 100 sığar" }, // NEW
    fewer: { de: "Es sind weniger", tr: "Daha az sığar" }, // NEW
    more: { de: "Es sind mehr", tr: "Daha çok sığar" }, // NEW
    help: { de: "Ich sage: 100 kleine Gläser passen in den Krug. Stimmt das? Klick auf eine Antwort. Dann prüfst du es.", tr: "Ben sürahiye 100 çay bardağı sığar diyorum. Doğru mu? Bir cevaba tıkla. Sonra kontrol edersin." }, // NEW
  },

  fill: {
    scene: { de: "Prüfen wir es! Leer ein kleines Glas nach dem anderen in den Krug, bis er voll ist. Ich zähle mit.", tr: "Hadi kontrol edelim! Sürahi dolana kadar çay bardaklarını tek tek boşalt. Ben de sayıyorum." }, // NEW
    hint: { de: "Zieh die kleinen Gläser auf den Krug, bis er voll ist.", tr: "Sürahi dolana kadar bardakları üstüne sürükle." }, // NEW
    help: { de: "Zieh ein kleines Glas auf den Krug. Oder tipp zuerst auf das Glas, dann auf den Krug. Mach weiter, bis der Krug voll ist.", tr: "Bir çay bardağını sürahinin üstüne sürükle. Ya da önce bardağa, sonra sürahiye dokun. Sürahi dolana kadar devam et." }, // NEW
    full: { de: "Voll! 10 kleine Gläser füllen den Krug. 10 Deziliter sind 1 Liter. Da habe ich mich vertan!", tr: "Doldu! 10 çay bardağı sürahiyi dolduruyor. Sürahide 1 litre var. Yanılmışım!" }, // NEW
    fullBoth: { de: "Voll! Schon 10 kleine Gläser füllen den Krug. 10 Deziliter sind 1 Liter. Jetzt wissen wir es.", tr: "Doldu! 10 çay bardağı sürahiyi dolduruyor. Sürahide 1 litre var. Artık biliyoruz." }, // NEW
  },

  why: {
    ask: { de: "Warum sind 1 Liter 10 Deziliter? Lies die Karten. Klick auf den Grund, der passt.", tr: "1 litre neden 10 çay bardağı eder? Kartları oku. Uyan nedene tıkla." }, // NEW
    hint: { de: "Klick auf den Grund, der passt.", tr: "Uyan nedene tıkla." }, // NEW
    help: { de: "Warum sind 1 Liter 10 Deziliter? Klick auf eine Karte. Den Lautsprecher auf der Karte kannst du antippen, dann hörst du sie.", tr: "1 litre neden 10 çay bardağı eder? Bir karta tıkla. Kartın üstündeki hoparlöre dokunursan onu dinlersin." }, // NEW
    gentleB: { de: "Hmm, der Krug hat es uns gezeigt. Zähl die kleinen Gläser im Krug: 10.", tr: "Hmm, sürahi bize gösterdi. Sürahideki bardakları say: 10." }, // NEW
    gentleC: { de: "Hmm, beim Meter sind es 100 Zentimeter. Beim Liter zählen wir Gläser. Zähl die Gläser im Krug: 10.", tr: "Hmm, metrede 100 santimetre var. Litrede bardak sayıyoruz. Sürahideki bardakları say: 10." }, // NEW
    right: { de: "Schnurr! Genau! 10 Deziliter sind 1 Liter. Der Krug zeigt es.", tr: "Mır mır! Bildin! 10 çay bardağı 1 litre eder. Sürahi bunu gösteriyor." }, // NEW
  },
  // The why cards sit at the top level: text:check reads them as T.<key> beside the WhyChooser.
  whyA: { de: "Zehn kleine Gläser füllen den Krug. Darum sind es 10 Deziliter.", tr: "On çay bardağı sürahiyi dolduruyor. Bu yüzden 10 bardak eder." }, // NEW
  whyB: { de: "Der Krug sieht sehr gross aus. Darum sind es 100 Deziliter.", tr: "Sürahi çok büyük görünüyor. Bu yüzden 100 bardak eder." }, // NEW
  whyC: { de: "Ein Meter hat 100 Zentimeter. Darum sind es 100 Deziliter.", tr: "Bir metre 100 santimetre eder. Bu yüzden 100 bardak eder." }, // NEW

  half: {
    scene: { de: "Mama hat eine Flasche Sirup. Auf der Flasche steht: ein halber Liter. Leer sie in den leeren Krug.", tr: "Annenin bir şişe limonatası var. Şişenin üstünde yarım litre yazıyor. Onu boş sürahiye boşalt." }, // NEW
    hint: { de: "Zieh die Flasche auf den Krug.", tr: "Şişeyi sürahinin üstüne sürükle." }, // NEW
    help: { de: "Zieh die Flasche auf den Krug. Oder tipp zuerst auf die Flasche, dann auf den Krug.", tr: "Şişeyi sürahinin üstüne sürükle. Ya da önce şişeye, sonra sürahiye dokun." }, // NEW
    mid: { de: "Der Krug ist halb voll. Schau auf die Striche: 5 Deziliter. Ein halber Liter sind 5 Deziliter.", tr: "Sürahi yarıya kadar doldu. Çizgilere bak: 5 çay bardağı. Yarım litre 5 çay bardağı eder." }, // NEW
    second: { de: "Hier ist noch eine Flasche. Leer sie auch hinein.", tr: "İşte bir şişe daha. Onu da boşalt." }, // NEW
    full: { de: "Voll! Zwei halbe Liter sind ein ganzer Liter.", tr: "Doldu! İki yarım litre bir litre eder." }, // NEW
  },

  idea: {
    idea: { de: "1 Liter sind 10 Deziliter. Ein halber Liter sind 5 Deziliter.", tr: "1 litre 10 çay bardağı eder. Yarım litre 5 çay bardağı eder." }, // NEW
    tall: { de: "Und: Ein hohes Glas kann wenig fassen, eine breite Schale viel. Der Messbecher sagt es dir.", tr: "Bir de: Uzun bir bardak az alabilir, geniş bir kâse çok. Bunu sana ölçü kabı söyler." }, // NEW
    useful: { de: "Das hilft beim Kochen, beim Sirup mischen und beim Giessen der Blumen.", tr: "Bu, yemek yaparken, limonata hazırlarken ve çiçek sularken işine yarar." }, // NEW
    hint: { de: "Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    help: { de: "Du weisst jetzt: 1 Liter sind 10 Deziliter. Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Artık biliyorsun: 1 litre 10 çay bardağı eder. Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    more: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  },

  ex: {
    ex1: { de: "Für Pfannkuchen braucht Mama 3 Deziliter Milch. Füll den Messbecher bis zum Pfeil.", tr: "Krep için Anneye 3 çay bardağı süt lazım. Ölçü kabını oka kadar doldur." }, // NEW
    ex1Right: { de: "Genau bis zum Pfeil! 3 Deziliter. Jetzt kann Mama backen.", tr: "Tam oka kadar! 3 çay bardağı. Artık Anne krep yapabilir." }, // NEW
    ex2: { de: "Das ist meine Trinkflasche. Schätz zuerst: Wie viele Deziliter passen hinein? Tipp auf eine Zahl.", tr: "Bu benim su mataram. Önce tahmin et: İçine kaç çay bardağı sığar? Bir sayıya dokun." }, // NEW
    ex2Pour: { de: "Jetzt messen wir. Leer die Trinkflasche in den Messbecher.", tr: "Şimdi ölçelim. Matarayı ölçü kabına boşalt." }, // NEW
    ex2Read: { de: "Lies den Messbecher. Schau, wie nah deine Schätzung war.", tr: "Ölçü kabına bak. Tahminin ne kadar yakınmış, gör." }, // NEW
    done: { de: "Fertig! Klick auf Noch ein Beispiel. Oder klick auf Jetzt üben.", tr: "Bitti! Bir örnek daha'ya tıkla. Ya da Şimdi dene'ye tıkla." }, // NEW
    doneLast: { de: "Fertig! Jetzt kannst du üben. Klick auf Jetzt üben.", tr: "Bitti! Şimdi alıştırma yapabilirsin. Şimdi dene'ye tıkla." }, // NEW
  },

  practice: {
    fill: { de: "Mama braucht so viel, wie auf dem Zettel steht. Füll den Messbecher bis zum Pfeil.", tr: "Anneye kâğıtta yazan kadar lazım. Ölçü kabını oka kadar doldur." }, // NEW
    fillHint: { de: "Füll bis zum Pfeil.", tr: "Oka kadar doldur." }, // NEW
    fillHelp: { de: "Zieh kleine Gläser oder die Flasche auf den Messbecher. Tippst du auf den Becher, kommt das Letzte zurück.", tr: "Çay bardaklarını ya da şişeyi ölçü kabına sürükle. Kaba dokunursan son koyduğun geri gelir." }, // NEW
    fillOver: { de: "Jetzt ist es über dem Pfeil. Tipp auf den Messbecher, dann kommt das Letzte zurück.", tr: "Şimdi okun üstüne çıktı. Ölçü kabına dokunursan son koyduğun geri gelir." }, // NEW
    fillTooMuch: { de: "Das ist zu viel für den Messbecher. Nimm ein kleines Glas.", tr: "Bu, ölçü kabı için çok fazla. Bir çay bardağı al." }, // NEW
    fillRight: { de: "Schnurr! Genau bis zum Pfeil.", tr: "Mır mır! Tam oka kadar." }, // NEW
    read: { de: "Wie viel Sirup ist im Messbecher? Zähl die Striche. Tipp auf die Zahl.", tr: "Ölçü kabında ne kadar limonata var? Çizgileri say. Sayıya dokun." }, // NEW
    readHelp: { de: "Fang unten an. Zähl jeden Strich bis zum Sirup. Dann tipp auf die Zahl.", tr: "Aşağıdan başla. Limonataya kadar her çizgiyi say. Sonra sayıya dokun." }, // NEW
    readLook: { de: "Hmm, zähl die Striche von unten bis zum Sirup.", tr: "Hmm, çizgileri aşağıdan limonataya kadar say." }, // NEW
    readRight: { de: "Schnurr! Genau so viel ist drin.", tr: "Mır mır! İçinde tam o kadar var." }, // NEW
    tallClaim: { de: "Ich sage: Ins höhere Gefäss passt mehr. Stimmt das?", tr: "Ben uzun olana daha çok sığar diyorum. Doğru mu?" }, // NEW
    tallHelp: { de: "Ich sage: Ins höhere Gefäss passt mehr. Klick auf Ja oder Nein. Dann prüfst du es.", tr: "Ben uzun olana daha çok sığar diyorum. Evet'e ya da Hayır'a tıkla. Sonra kontrol edersin." }, // NEW
    tallCheck: { de: "Prüfen wir es! Leer beide in die Messbecher.", tr: "Hadi kontrol edelim! İkisini de ölçü kaplarına boşalt." }, // NEW
    tallCheckHelp: { de: "Zieh jedes Gefäss auf einen leeren Messbecher. Oder tipp zuerst auf das Gefäss, dann auf den Becher.", tr: "Her birini boş bir ölçü kabına sürükle. Ya da önce ona, sonra ölçü kabına dokun." }, // NEW
    tallRight: { de: "Schau, diesmal fasst das höhere wirklich mehr. Diesmal stimmt es!", tr: "Bak, bu sefer uzun olan gerçekten daha çok alıyor. Bu sefer doğru!" }, // NEW
    tallOops: { de: "Oh! Das niedrigere fasst mehr. Da habe ich mich vertan. Danke!", tr: "Aa! Kısa olan daha çok alıyor. Yanılmışım. Teşekkürler!" }, // NEW
    tallSame: { de: "Oh! Beide fassen gleich viel. Da habe ich mich vertan. Danke!", tr: "Aa! İkisi eşit alıyor. Yanılmışım. Teşekkürler!" }, // NEW
    steepIntro: { de: "Für kleine Mengen gibt es Milliliter. 1 Deziliter sind 100 Milliliter. 1 Liter sind 1000 Milliliter.", tr: "Küçük miktarlar için mililitre var. Bir çay bardağı 100 mililitre kadar. 1 litre 1000 mililitre eder." }, // NEW
    two: { de: "Im Krug ist 1 Liter, im Glas noch etwas dazu. Wie viele Deziliter sind das zusammen?", tr: "Sürahide 1 litre, bardakta biraz daha var. Hepsi kaç mililitre eder?" }, // NEW
    twoHelp: { de: "1 Liter sind 10 Deziliter. Zähl die Deziliter im Glas dazu. Dann tipp auf die Zahl.", tr: "1 litre 1000 mililitre eder. Bardaktakini de ekle. Sonra sayıya dokun." }, // NEW
    twoRight: { de: "Schnurr! Genau so viele Deziliter.", tr: "Mır mır! Tam o kadar mililitre." }, // NEW
    ml: { de: "Wie viele Milliliter sind in den kleinen Gläsern?", tr: "Çay bardaklarında kaç mililitre var?" }, // NEW
    mlHelp: { de: "Ein kleines Glas fasst 100 Milliliter. Zähl in Hunderterschritten.", tr: "Bir çay bardağı 100 mililitre alır. Yüzer yüzer say." }, // NEW
    mlRight: { de: "Schnurr! Genau so viele Milliliter.", tr: "Mır mır! Tam o kadar mililitre." }, // NEW
    more: { de: "Wo ist mehr drin? Klick auf deine Antwort.", tr: "Hangisinde daha çok var? Cevabına tıkla." }, // NEW
    moreHelp: { de: "Schau auf die Zettel. Mach beide zu Millilitern, dann vergleich.", tr: "Kâğıtlara bak. İkisini de mililitreye çevir, sonra karşılaştır." }, // NEW
    moreRight: { de: "Schnurr! Genau, du hast richtig verglichen.", tr: "Mır mır! Bildin, doğru karşılaştırdın." }, // NEW
    left: { de: "Links ist mehr", tr: "Solda daha çok" }, // NEW
    right: { de: "Rechts ist mehr", tr: "Sağda daha çok" }, // NEW
    same: { de: "Gleich viel", tr: "İkisi eşit" }, // NEW
    miss: { de: "Hmm, schau nochmal genau hin.", tr: "Hmm, bir daha dikkatle bak." }, // NEW
    doneHint: { de: "Nochmal oder Steiler? Du wählst.", tr: "Bir daha mı, daha zor mu? Sen seç." }, // NEW
    doneHelp: { de: "Fertig! Klick auf Nochmal. Oder probier Steiler.", tr: "Bitti! Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  },

  praise: { de: "Du hast es gewusst. Danke!", tr: "Sen biliyordun. Teşekkürler!" }, // NEW
  next: { de: "Fertig! Du hast genau hingeschaut. Klick auf Weiter.", tr: "Bitti! Çok iyi baktın. Devam'a tıkla." }, // NEW

  // Labels: shown or read by screen readers, never spoken by KI-tty.
  L: {
    jug: { de: "Krug", tr: "Sürahi" }, // NEW
    glass: { de: "Kleines Glas, 1 Deziliter", tr: "Çay bardağı" }, // NEW
    bottle: { de: "Flasche, ein halber Liter", tr: "Şişe, yarım litre" }, // NEW
    drink: { de: "Trinkflasche", tr: "Su matarası" }, // NEW
    measure: { de: "Messbecher", tr: "Ölçü kabı" }, // NEW
    measureA: { de: "Erster Messbecher", tr: "Birinci ölçü kabı" }, // NEW
    measureB: { de: "Zweiter Messbecher", tr: "İkinci ölçü kabı" }, // NEW
    zettel: { de: "Zettel", tr: "Kâğıt" }, // NEW
    taller: { de: "Höheres Gefäss", tr: "Uzun kap" }, // NEW
    lower: { de: "Niedrigeres Gefäss", tr: "Kısa kap" }, // NEW
    choices: { de: "Zahlen zur Wahl", tr: "Seçilecek sayılar" }, // NEW
    guess: { de: "Deine Schätzung", tr: "Tahminin" }, // NEW
  },
  /** An amount in the jugs for screen readers: "3 Deziliter" / "3 çay bardağı". */
  glasses: (n: number): Bi => ({ de: `${n} Deziliter`, tr: `${n} çay bardağı` }), // NEW
};
