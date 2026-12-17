// Story 7, the robot cook: an algorithm is a list of steps in an order. For some steps the order matters,
// for others it does not. Every line here is NEW: a draft without a native-speaker review (ADR-0015).
// KIT lines (start, same, different, steeper) come from the kit.
import type { Bi } from "../../kit/index.ts";

export const T = {
  title: { de: "Der Roboterkoch", tr: "Robot aşçı" }, // NEW
  intro: {
    de: "Miau! Oma hat Hunger. Sie wünscht sich ein Sandwich. Heute bin ich ein Roboterkoch!",
    tr: "Miyav! Babaannenin karnı acıktı. Bir sandviç istiyor. Bugün ben bir robot aşçıyım!",
  }, // NEW
  scene1: {
    de: "Ein Roboter macht genau das, was auf den Karten steht. Genau in dieser Reihenfolge. Zieh die Karten von oben auf die Plätze unten. Wenn alle Plätze voll sind, drück «Los». Soll ich dir den ersten Schritt zeigen? Dann drück «Zeig es mir».",
    tr: "Robot, kartlarda ne yazıyorsa tam olarak onu yapar. Hem de tam o sırayla. Yukarıdaki kartları aşağıdaki yerlere sürükle. Bütün yerler dolunca «Başla» düğmesine bas. İlk adımı sana göstereyim mi? O zaman «Göster bana» düğmesine bas.",
  }, // NEW
  doBuild: {
    de: "Zieh eine Karte auf den nächsten freien Platz. Oder klick zuerst die Karte und dann den Platz.",
    tr: "Bir kartı sıradaki boş yere sürükle. Ya da önce karta, sonra yere tıkla.",
  }, // NEW

  // Finding the way: what to do now, for the hint and KI-tty's help button
  showBtn: { de: "Zeig es mir", tr: "Göster bana" }, // NEW
  showMe1: {
    de: "Schau zu, ich zeige es dir. Was braucht Oma zuerst? Einen Teller!",
    tr: "İzle, sana göstereyim. Babaannenin önce neye ihtiyacı var? Bir tabağa!",
  }, // NEW
  showMe2: {
    de: "Ich lege die Karte «Teller hinstellen» auf Platz 1. Jetzt du! Welche Karte kommt auf Platz 2? Zieh sie hin.",
    tr: "«Tabağı koy» kartını 1. yere koyuyorum. Şimdi sen! 2. yere hangi kart gelir? Onu oraya sürükle.",
  }, // NEW
  hShow: {
    de: "Drück «Zeig es mir». Oder zieh selbst eine Karte auf Platz 1.",
    tr: "«Göster bana» düğmesine bas. Ya da kendin bir kartı 1. yere sürükle.",
  }, // NEW
  helpShow: {
    de: "Oben liegen die Karten. Unten sind die leeren Plätze 1, 2, 3, 4, 5. Drück «Zeig es mir», dann lege ich die erste Karte für dich hin.",
    tr: "Kartlar yukarıda. Aşağıda 1, 2, 3, 4, 5 numaralı boş yerler var. «Göster bana» düğmesine bas, ilk kartı senin için ben koyayım.",
  }, // NEW
  helpBuild: {
    de: "Oben liegen die Karten. Unten ist die Reihe mit den Plätzen. Was kommt als Nächstes? Zieh diese Karte auf den ersten freien Platz. Oder klick zuerst die Karte und dann den Platz.",
    tr: "Kartlar yukarıda. Aşağıda yerlerin olduğu sıra var. Sırada ne var? O kartı ilk boş yere sürükle. Ya da önce karta, sonra yere tıkla.",
  }, // NEW
  helpBuildExtra: {
    de: "Oben liegen die Karten. Eine davon gehört zu einer anderen Aufgabe: Lass sie oben liegen. Zieh die anderen der Reihe nach auf die Plätze unten.",
    tr: "Kartlar yukarıda. Biri başka bir işe ait: Onu yukarıda bırak. Diğerlerini sırayla aşağıdaki yerlere sürükle.",
  }, // NEW
  helpBuildRepeat: {
    de: "Oben liegen die Karten. Die Karte «3 mal» macht den Schritt davor noch 2 mal. Leg sie direkt hinter den Schritt, der 3 mal passieren soll.",
    tr: "Kartlar yukarıda. «3 kez» kartı, önündeki adımı 2 kez daha yapar. Onu, 3 kez yapılması gereken adımın hemen arkasına koy.",
  }, // NEW
  helpGo: {
    de: "Alle Karten liegen in der Reihe. Drück den gelben Knopf «Los». Dann macht der Roboter alles der Reihe nach.",
    tr: "Bütün kartlar sırada. Sarı «Başla» düğmesine bas. Sonra robot her şeyi sırayla yapar.",
  }, // NEW
  hFix: { de: "Klick eine Karte in der Reihe an. Dann geht sie zurück.", tr: "Sıradaki bir karta tıkla. O zaman geri gider." }, // NEW
  helpFix: {
    de: "Eine Karte gehört an einen anderen Platz. Klick sie in der Reihe an, dann geht sie nach oben zurück. Leg sie neu hin und drück «Los».",
    tr: "Bir kartın yeri başka. Sıradaki o karta tıkla, yukarı geri gider. Onu yeniden koy ve «Başla» düğmesine bas.",
  }, // NEW
  hStart: { de: "Drück «Los geht's!».", tr: "«Hadi başlayalım!» düğmesine bas." }, // NEW
  helpStart: {
    de: "Drück unten den grünen Knopf «Los geht's!». Dann fangen wir an.",
    tr: "Aşağıdaki yeşil «Hadi başlayalım!» düğmesine bas. Sonra başlıyoruz.",
  }, // NEW
  hChoose: {
    de: "Du entscheidest: «Ja, stimmt» oder «Nein, stimmt nicht».", // neg-ok: quotes the answer button to her claim
    tr: "Sen karar ver: «Evet, haklısın» ya da «Hayır, haklı değilsin».", // neg-ok: quotes the answer button to her claim
  }, // NEW
  helpClaim: {
    de: "Ich sage: Die Reihenfolge ist nie wichtig. Stimmt das? Wenn du mir glaubst, drück «Ja, stimmt». Wenn nicht, drück «Nein, stimmt nicht».", // neg-ok: her claim to judge
    tr: "Diyorum ki: Sıra hiç önemli değil. Bu doğru mu? Bana inanıyorsan «Evet, haklısın» düğmesine bas. İnanmıyorsan «Hayır, haklı değilsin» düğmesine bas.", // neg-ok: her claim to judge
  }, // NEW
  hWhy: { de: "Klick den Grund, der für dich passt.", tr: "Sana uygun gelen sebebe tıkla." }, // NEW
  helpWhy: {
    de: "Unten sind Karten mit Gründen. Welcher Grund passt zum Sandwich? Du wählst: Klick die Karte an, die für dich passt.",
    tr: "Aşağıda sebeplerin yazdığı kartlar var. Hangi sebep sandviçe uyuyor? Sen seç: Sana uygun gelen karta tıkla.",
  }, // NEW
  hSwap: { de: "Drück «Käse und Tomate tauschen».", tr: "«Peynirle domatesin yerini değiştir» düğmesine bas." }, // NEW
  helpSwap: {
    de: "Schau auf die Reihe: Da liegen Käse und Tomate. Drück den Knopf «Käse und Tomate tauschen». Dann wechseln die zwei Karten den Platz.",
    tr: "Sıraya bak: Orada peynir ve domates var. «Peynirle domatesin yerini değiştir» düğmesine bas. O zaman iki kart yer değiştirir.",
  }, // NEW
  hGoOnly: { de: "Drück «Los».", tr: "«Başla» düğmesine bas." }, // NEW
  helpSwapGo: {
    de: "Käse und Tomate haben den Platz getauscht. Drück jetzt den gelben Knopf «Los». Dann macht der Roboter das neue Sandwich.",
    tr: "Peynir ve domates yer değiştirdi. Şimdi sarı «Başla» düğmesine bas. Sonra robot yeni sandviçi yapar.",
  }, // NEW
  hCompare: { de: "Gleich oder anders? Du wählst.", tr: "Aynı mı, farklı mı? Sen seç." }, // NEW
  helpCompare: {
    de: "Links ist das erste Sandwich, rechts das getauschte. Schau, was auf beiden liegt. Dann drück «gleich» oder «anders».",
    tr: "Solda ilk sandviç, sağda yer değiştirilmiş olan var. İkisinin üstünde ne olduğuna bak. Sonra «aynı» ya da «farklı» düğmesine bas.",
  }, // NEW
  hNext: {
    de: "Du wählst: «Noch ein Beispiel» oder «Jetzt üben».",
    tr: "Sen seç: «Bir örnek daha» ya da «Şimdi dene».",
  }, // NEW
  helpNext: {
    de: "Willst du noch ein Beispiel sehen? Dann drück «Noch ein Beispiel». Willst du selbst Aufgaben lösen? Dann drück «Jetzt üben».",
    tr: "Bir örnek daha görmek ister misin? O zaman «Bir örnek daha» düğmesine bas. Kendin görev çözmek ister misin? O zaman «Şimdi dene» düğmesine bas.",
  }, // NEW
  hExDone: { de: "Geschafft! Wähle unten, wie es weitergeht.", tr: "Başardın! Nasıl devam edeceğini aşağıdan seç." }, // NEW
  helpExDone: {
    de: "Das hat geklappt. Unten sind die Knöpfe. Drück «Jetzt üben», dann bekommst du eigene Aufgaben.",
    tr: "Oldu. Aşağıda düğmeler var. «Şimdi dene» düğmesine bas, sana kendi görevlerin gelir.",
  }, // NEW
  hPDone: { de: "Geschafft! Drück «Nochmal».", tr: "Başardın! «Bir daha» düğmesine bas." }, // NEW
  helpPDone: {
    de: "Das hat geklappt. Drück «Nochmal», dann kommt eine neue Aufgabe. Oder drück «Steiler», dann wird es ein bisschen schwieriger.",
    tr: "Oldu. «Bir daha» düğmesine bas, yeni bir görev gelir. Ya da «Daha zor» düğmesine bas, o zaman görevler biraz zorlaşır.",
  }, // NEW
  pDo: { de: "Zieh die Karten auf die Plätze. Dann drück «Los».", tr: "Kartları yerlere sürükle. Sonra «Başla» düğmesine bas." }, // NEW
  pRepeatPlace: {
    de: "Leg «3 mal» direkt hinter den Schritt, der 3 mal passieren soll.",
    tr: "«3 kez» kartını, 3 kez yapılması gereken adımın hemen arkasına koy.",
  }, // NEW
  go: { de: "Los", tr: "Başla" }, // NEW
  full: { de: "Alle Plätze sind voll. Drück «Los»!", tr: "Bütün yerler doldu. «Başla» düğmesine bas!" }, // NEW
  slot: (n: number): Bi => ({ de: `Platz ${n}, frei`, tr: `${n}. yer, boş` }), // NEW
  slotWith: (n: number, card: Bi): Bi => ({
    de: `Platz ${n}: ${card.de}. Klick, dann geht die Karte zurück.`,
    tr: `${n}. yer: ${card.tr}. Tıklarsan kart geri gider.`,
  }), // NEW
  tray: { de: "Karten, die auf einen Platz warten", tr: "Yer bekleyen kartlar" }, // NEW
  sandwichOops: {
    de: "So ist es passiert. Oma wartet noch auf ihr Sandwich. Ändere die Reihenfolge und drück nochmal «Los».",
    tr: "İşte böyle oldu. Babaanne hâlâ sandviçini bekliyor. Sırayı değiştir ve tekrar «Başla» düğmesine bas.",
  }, // NEW
  sandwichDone: {
    de: "Oma sagt: Mmh, ein feines Sandwich! Danke, kleiner Roboter.",
    tr: "Babaanne diyor ki: Mmm, ne güzel bir sandviç! Teşekkürler, küçük robot.",
  }, // NEW

  // KI-tty wrong on purpose
  claim: {
    de: "Weisst du was? Ich glaube, die Reihenfolge ist nie wichtig. Wie bei 2 + 3 und 3 + 2. Das gibt beides 5.", // neg-ok: KI-tty's mistake to judge
    tr: "Biliyor musun? Bence sıra hiç önemli değil. Tıpkı 2 + 3 ve 3 + 2 gibi. İkisi de 5 eder.", // neg-ok: KI-tty's mistake to judge
  }, // NEW
  question: {
    de: "Hab ich recht? Du entscheidest: Drück «Ja, stimmt» oder «Nein, stimmt nicht».", // neg-ok: quotes the answer button
    tr: "Haklı mıyım? Sen karar ver: «Evet, haklısın» ya da «Hayır, haklı değilsin» düğmesine bas.", // neg-ok: quotes the answer button
  }, // NEW
  yes: { de: "Ja, stimmt", tr: "Evet, haklısın" }, // NEW
  no: { de: "Nein, stimmt nicht", tr: "Hayır, haklı değilsin" }, // NEW neg-ok: her answer to the claim
  letsTry: { de: "Probieren wir es aus! Ich drehe die Reihe ganz um.", tr: "Hadi deneyelim! Sırayı tamamen ters çeviriyorum." }, // NEW
  whatNow: {
    de: "Hmm. Ist das ein Sandwich für Oma? Ist die Reihenfolge wirklich nie wichtig?", // neg-ok: asks her to judge the claim
    tr: "Hmm. Bu babaanne için bir sandviç mi? Sıra gerçekten hiç önemli değil mi?", // neg-ok: asks her to judge the claim
  }, // NEW
  fixedMe: {
    de: "Du hast recht, ich habe mich vertan! Die Reihenfolge ist manchmal wichtig.",
    tr: "Haklısın, yanılmışım! Sıra bazen önemli.",
  }, // NEW
  whyA: {
    de: "Manche Schritte brauchen einen Schritt davor. Die Butter braucht zuerst das Brot.",
    tr: "Bazı adımlar için önce başka bir adım gerekir. Tereyağı için önce ekmek lazım.",
  }, // NEW
  whyB: { de: "Der Roboter war einfach zu schnell.", tr: "Robot sadece fazla hızlıydı." }, // NEW
  whyC: { de: "Das passiert nur, wenn es viele Schritte sind.", tr: "Bu sadece çok adım olunca olur." }, // NEW
  gentleB: {
    de: "Hmm, ich mache es ganz langsam. Zuerst Butter, dann Brot. Schau, wo die Butter landet.",
    tr: "Hmm, bu sefer çok yavaş yapıyorum. Önce tereyağı, sonra ekmek. Bak, tereyağı nereye gidiyor.",
  }, // NEW
  gentleBEnd: {
    de: "Langsam oder schnell: Die Butter landet daneben. Es liegt an der Reihenfolge.",
    tr: "Yavaş ya da hızlı, hep aynı: Tereyağı yine kenara düşüyor. Mesele sırada.",
  }, // NEW
  gentleC: {
    de: "Hmm, schau, nur zwei Schritte. Zuerst das Brot, dann der Teller.",
    tr: "Hmm, bak, sadece iki adım. Önce ekmek, sonra tabak.",
  }, // NEW
  gentleCEnd: {
    de: "Der Teller steht auf dem Brot! Auch bei zwei Schritten ist die Reihenfolge wichtig.",
    tr: "Tabak ekmeğin üstünde duruyor! İki adımda bile sıra önemli.",
  }, // NEW
  whyRight: {
    de: "Schnurr! Genau! Manche Schritte brauchen einen Schritt davor. Bei 2 + 3 darfst du tauschen, beim Sandwich nur manchmal.",
    tr: "Mır mır! Bildin! Bazı adımlar için önce başka bir adım gerekir. 2 + 3'te yer değiştirebilirsin, sandviçte sadece bazen.",
  }, // NEW

  // The other side: steps that may be swapped
  swapIntro: {
    de: "Aber pass auf: Manche Schritte darfst du tauschen. Tausch Käse und Tomate. Dann drück «Los».",
    tr: "Ama dikkat: Bazı adımların yerini değiştirebilirsin. Peynirle domatesin yerini değiştir. Sonra «Başla» düğmesine bas.",
  }, // NEW
  swapBtn: { de: "Käse und Tomate tauschen", tr: "Peynirle domatesin yerini değiştir" }, // NEW
  swapped: { de: "Getauscht! Jetzt drück «Los».", tr: "Yerleri değişti! Şimdi «Başla» düğmesine bas." }, // NEW
  before: { de: "Vorher", tr: "Önce" }, // NEW
  after: { de: "Getauscht", tr: "Değiştirilmiş" }, // NEW
  compareAsk: { de: "Schau beide Sandwiches an. Gleich oder anders?", tr: "İki sandviçe de bak. Aynı mı, farklı mı?" }, // NEW
  compareGentle: {
    de: "Hmm, schau genau hin. Auf beiden liegen Brot, Butter, Käse und Tomate. Alles am selben Ort.",
    tr: "Hmm, dikkatlice bak. İkisinde de ekmek, tereyağı, peynir ve domates var. Hepsi aynı yerde.",
  }, // NEW
  compareRight: {
    de: "Genau! Käse und Tomate brauchen nur die Butter. Was davon zuerst kommt, darfst du frei wählen.",
    tr: "Bildin! Peynir ve domates için sadece tereyağı gerekir. Hangisinin önce geleceğini sen seçebilirsin.",
  }, // NEW

  // The idea and what it is good for
  idea: {
    de: "Eine Liste von Schritten in einer Reihenfolge heisst Algorithmus. Manche Schritte brauchen eine feste Reihenfolge, andere darfst du tauschen.",
    tr: "Sırayla dizilmiş adımların listesine algoritma denir. Bazı adımların sırası sabittir, bazılarının yerini değiştirebilirsin.",
  }, // NEW
  ideaShort: { de: "Algorithmus: Schritte in einer Reihenfolge", tr: "Algoritma: sırayla dizilmiş adımlar" }, // NEW
  useful: {
    de: "Das brauchst du jeden Tag: beim Anziehen, beim Zähneputzen, beim schriftlichen Rechnen. Und ein Computer macht genau das: Er folgt Schritt für Schritt einem Algorithmus.",
    tr: "Bunu her gün kullanırsın: giyinirken, diş fırçalarken, alt alta işlem yaparken. Bilgisayar da tam bunu yapar: Bir algoritmayı adım adım izler.",
  }, // NEW

  // Running the cards: lines for any routine
  // The running slot is lit, so the run lines need no card name.
  notBelong: { de: "Diese Karte gehört zu einer anderen Aufgabe! Ich lasse sie aus.", tr: "Bu kart başka bir işe ait! Onu atlıyorum." }, // NEW
  repeatLabel: { de: "3 mal: der Schritt davor", tr: "Önceki adım: 3 kez" }, // NEW
  repeatNothing: {
    de: "3 mal? Davor muss ein Schritt liegen, den ich wiederholen kann.",
    tr: "3 kez mi? Önünde tekrarlayacağım bir adım olmalı.",
  }, // NEW
  repeatOk: { de: "Den Schritt davor noch 2 mal. Jetzt sind es 3 mal!", tr: "Önceki adım 2 kez daha. Şimdi toplam 3 kez oldu!" }, // NEW
  repeatWrong: { de: "Ich mache den Schritt davor noch 2 mal. Hoppla, das ist zu viel!", tr: "Önceki adımı 2 kez daha yapıyorum. Hoppala, bu çok fazla!" }, // NEW
  /** By the id of each routine's repeat target: the row has ended, so the line names the step. */
  repeatMissing: {
    scrub: { de: "Hmm, «Zähne putzen» soll 3 mal passieren. Wohin gehört die Karte «3 mal»?", tr: "Hmm, «Dişleri fırçala» 3 kez olmalı. «3 kez» kartı nereye gitmeli?" },
    water: { de: "Hmm, «Giessen» soll 3 mal passieren. Wohin gehört die Karte «3 mal»?", tr: "Hmm, «Sula» 3 kez olmalı. «3 kez» kartı nereye gitmeli?" },
    spoon: { de: "Hmm, «Futter löffeln» soll 3 mal passieren. Wohin gehört die Karte «3 mal»?", tr: "Hmm, «Mamayı kaşıkla» 3 kez olmalı. «3 kez» kartı nereye gitmeli?" },
  }, // NEW
  extraEnd: {
    de: "Eine Karte ist zu viel. Nimm sie aus der Reihe und leg die richtige hin.",
    tr: "Bir kart fazla. Onu sıradan çıkar ve doğru kartı koy.",
  }, // NEW
  pOops: {
    de: "So ist es passiert. Ändere die Reihenfolge und drück nochmal «Los».",
    tr: "İşte böyle oldu. Sırayı değiştir ve tekrar «Başla» düğmesine bas.",
  }, // NEW
  pExtraIntro: {
    de: "Achtung: Eine Karte gehört zu einer anderen Aufgabe. Lass sie oben liegen.",
    tr: "Dikkat: Bir kart başka bir işe ait. Onu yukarıda bırak.",
  }, // NEW
  pRepeatIntro: {
    de: "Neu ist die Karte «3 mal». Sie macht den Schritt davor noch 2 mal, also 3 mal.",
    tr: "Yeni kart: «3 kez». Önündeki adımı 2 kez daha yapar, yani toplam 3 kez.",
  }, // NEW

  // The sandwich
  sandwich: {
    title: { de: "Omas Sandwich", tr: "Babaannenin sandviçi" }, // NEW
    plate: {
      label: { de: "Teller hinstellen", tr: "Tabağı koy" }, // NEW
      say: { de: "Ich stelle den Teller hin.", tr: "Tabağı koyuyorum." }, // NEW
      late: {
        bread: { de: "Ich stelle den Teller hin. Oh, mitten auf das Brot!", tr: "Tabağı koyuyorum. Aa, tam ekmeğin üstüne!" }, // NEW
      },
    },
    bread: {
      label: { de: "Brot hinlegen", tr: "Ekmeği koy" }, // NEW
      say: { de: "Ich lege das Brot auf den Teller.", tr: "Ekmeği tabağa koyuyorum." }, // NEW
      needs: {
        plate: {
          de: "Ich lege das Brot hin. Oh, direkt auf den Tisch! Der Teller fehlt noch.",
          tr: "Ekmeği koyuyorum. Aa, doğrudan masaya! Tabak eksik.",
        }, // NEW
      },
    },
    butter: {
      label: { de: "Butter streichen", tr: "Tereyağı sür" }, // NEW
      say: { de: "Ich streiche Butter auf das Brot.", tr: "Ekmeğe tereyağı sürüyorum." }, // NEW
      needs: {
        bread: {
          de: "Ich streiche die Butter. Aber wohin? Zuerst braucht es das Brot!",
          tr: "Tereyağını sürüyorum. Ama nereye? Önce ekmek lazım!",
        }, // NEW
      },
      late: {
        cheese: { de: "Ich streiche die Butter. Oh, oben auf den Käse!", tr: "Tereyağını sürüyorum. Aa, peynirin üstüne!" }, // NEW
        tomato: { de: "Ich streiche die Butter. Oh, oben auf die Tomate!", tr: "Tereyağını sürüyorum. Aa, domatesin üstüne!" }, // NEW
      },
    },
    cheese: {
      label: { de: "Käse drauflegen", tr: "Peyniri koy" }, // NEW
      say: { de: "Ich lege den Käse auf die Butter.", tr: "Peyniri tereyağının üstüne koyuyorum." }, // NEW
      needs: {
        butter: {
          de: "Ich lege den Käse hin. Hoppla, er rutscht weg! Die Butter fehlt noch darunter.",
          tr: "Peyniri koyuyorum. Hoppala, kayıp gidiyor! Altında tereyağı eksik.",
        }, // NEW
      },
    },
    tomato: {
      label: { de: "Tomate drauflegen", tr: "Domatesi koy" }, // NEW
      say: { de: "Ich lege die Tomate auf die Butter.", tr: "Domatesi tereyağının üstüne koyuyorum." }, // NEW
      needs: {
        butter: {
          de: "Ich lege die Tomate hin. Die Scheiben rollen davon! Die Butter fehlt noch.",
          tr: "Domatesi koyuyorum. Dilimler yuvarlanıp gidiyor! Tereyağı eksik.",
        }, // NEW
      },
    },
  },

  // Practice: getting dressed
  dress: {
    title: { de: "Der Teddy zieht sich an", tr: "Ayıcık giyiniyor" }, // NEW
    intro: {
      de: "Mein Teddy will nach draussen. Ich ziehe ihn an, genau nach deinen Karten.",
      tr: "Oyuncak ayım dışarı çıkmak istiyor. Onu giydiriyorum, tam senin kartlarına göre.",
    }, // NEW
    done: {
      de: "Der Teddy ist fertig! Socken und Hose darfst du tauschen, die Mütze darf an jeden Platz. Aber die Schuhe kommen nach den Socken und der Hose.",
      tr: "Ayıcık hazır! Çorapla pantolonun yerini değiştirebilirsin, bere de her yere gelebilir. Ama ayakkabılar çoraptan ve pantolondan sonra gelir.",
    }, // NEW
    socks: {
      label: { de: "Socken anziehen", tr: "Çorapları giy" }, // NEW
      say: { de: "Ich ziehe die Socken an.", tr: "Çorapları giydiriyorum." }, // NEW
      late: {
        shoes: { de: "Ich ziehe die Socken an. Über die Schuhe! Sieht das lustig aus!", tr: "Çorapları giydiriyorum. Ayakkabıların üstüne! Ne komik görünüyor." }, // NEW
      },
    },
    pants: {
      label: { de: "Hose anziehen", tr: "Pantolonu giy" }, // NEW
      say: { de: "Ich ziehe die Hose an.", tr: "Pantolonu giydiriyorum." }, // NEW
      late: {
        shoes: { de: "Ich ziehe die Hose an. Über die Schuhe? Das klemmt!", tr: "Pantolonu giydiriyorum. Ayakkabıların üstünden mi? Takılıyor!" }, // NEW
      },
    },
    shoes: {
      label: { de: "Schuhe anziehen", tr: "Ayakkabıları giy" }, // NEW
      say: { de: "Ich ziehe die Schuhe an.", tr: "Ayakkabıları giydiriyorum." }, // NEW
      needs: {
        socks: { de: "Ich ziehe die Schuhe an. Aber ohne Socken! Das drückt.", tr: "Ayakkabıları giydiriyorum. Ama çorapsız! Ayağını sıkıyor." }, // NEW
        pants: {
          de: "Ich ziehe die Schuhe an. Aber die Hose fehlt noch. Wie soll sie jetzt über die Schuhe?",
          tr: "Ayakkabıları giydiriyorum. Ama pantolon eksik. Şimdi ayakkabıların üstünden nasıl geçecek?",
        }, // NEW
      },
    },
    hat: {
      label: { de: "Mütze aufsetzen", tr: "Bereyi tak" }, // NEW
      say: { de: "Ich setze die Mütze auf.", tr: "Bereyi takıyorum." }, // NEW
    },
  },

  // Practice: brushing teeth
  teeth: {
    title: { de: "Zähne putzen", tr: "Diş fırçalama" }, // NEW
    intro: {
      de: "Jetzt putze ich meine Zähne, genau nach deinen Karten.",
      tr: "Şimdi dişlerimi fırçalıyorum, tam senin kartlarına göre.",
    }, // NEW
    goal: { de: "Die Zähne wollen 3 mal geputzt werden.", tr: "Dişler 3 kez fırçalanmak istiyor." }, // NEW
    done: {
      de: "Blitzblank! Den Becher kannst du früher oder später füllen. Aber die Zahnpasta kommt vor dem Putzen.",
      tr: "Pırıl pırıl! Bardağı daha önce ya da daha sonra doldurabilirsin. Ama diş macunu fırçalamadan önce gelir.",
    }, // NEW
    cup: {
      label: { de: "Becher füllen", tr: "Bardağı doldur" }, // NEW
      say: { de: "Ich fülle den Becher mit Wasser.", tr: "Bardağı suyla dolduruyorum." }, // NEW
    },
    paste: {
      label: { de: "Zahnpasta drauf", tr: "Macunu sür" }, // NEW
      say: { de: "Ich gebe Zahnpasta auf die Bürste.", tr: "Fırçaya diş macunu sürüyorum." }, // NEW
      late: {
        scrub: { de: "Ich gebe Zahnpasta auf die Bürste. Aber das Putzen ist schon vorbei!", tr: "Fırçaya macun sürüyorum. Ama fırçalama çoktan bitti!" }, // NEW
      },
    },
    scrub: {
      label: { de: "Zähne putzen", tr: "Dişleri fırçala" }, // NEW
      say: { de: "Ich putze die Zähne. Schrubb, schrubb!", tr: "Dişleri fırçalıyorum. Fırt fırt!" }, // NEW
      needs: {
        paste: { de: "Ich putze. Aber ohne Zahnpasta! Die Bürste ist ganz trocken.", tr: "Fırçalıyorum. Ama macunsuz! Fırça kupkuru." }, // NEW
      },
    },
    rinse: {
      label: { de: "Mund spülen", tr: "Ağzını çalkala" }, // NEW
      say: { de: "Ich spüle den Mund aus.", tr: "Ağzımı çalkalıyorum." }, // NEW
      needs: {
        cup: { de: "Ich will spülen. Aber der Becher ist ja leer!", tr: "Çalkalamak istiyorum. Ama bardak boş!" }, // NEW
        scrub: { de: "Ich spüle den Mund. Aber zuerst kommt das Putzen!", tr: "Ağzımı çalkalıyorum. Ama önce fırçalamak gelir!" }, // NEW
      },
    },
  },

  // Practice: planting a seed
  seed: {
    title: { de: "Der Blumentopf", tr: "Saksı" }, // NEW
    intro: {
      de: "Mama hat mir einen Samen geschenkt. Ich pflanze ihn, genau nach deinen Karten.",
      tr: "Annem bana bir tohum hediye etti. Onu ekiyorum, tam senin kartlarına göre.",
    }, // NEW
    goal: { de: "Der Samen braucht 3 mal Wasser, dann wächst er.", tr: "Tohumun büyümesi için 3 kez su lazım." }, // NEW
    done: {
      de: "Gepflanzt! Den Topf darfst du jederzeit an die Sonne stellen. Aber Erde, Samen, Wasser: Da ist die Reihenfolge wichtig.",
      tr: "Ektik! Saksıyı istediğin zaman güneşe koyabilirsin. Ama toprak, tohum, su: Bunlarda sıra önemli.",
    }, // NEW
    earth: {
      label: { de: "Erde einfüllen", tr: "Toprak doldur" }, // NEW
      say: { de: "Ich fülle Erde in den Topf.", tr: "Saksıya toprak dolduruyorum." }, // NEW
    },
    seed: {
      label: { de: "Samen hineinlegen", tr: "Tohumu göm" }, // NEW
      say: { de: "Ich lege den Samen in die Erde.", tr: "Tohumu toprağa ekiyorum." }, // NEW
      needs: {
        earth: { de: "Der Samen fällt in den leeren Topf. Zuerst braucht es Erde!", tr: "Tohum boş saksıya düşüyor. Önce toprak lazım!" }, // NEW
      },
    },
    water: {
      label: { de: "Giessen", tr: "Sula" }, // NEW
      say: { de: "Ich giesse die Erde.", tr: "Toprağı suluyorum." }, // NEW
      needs: {
        earth: { de: "Ich giesse den leeren Topf. Jetzt ist es ein kleiner Teich!", tr: "Boş saksıyı suluyorum. Şimdi küçük bir gölet oldu!" }, // NEW
        seed: { de: "Ich giesse. Aber der Samen fehlt noch.", tr: "Suluyorum. Ama tohum eksik." }, // NEW
      },
    },
    sun: {
      label: { de: "An die Sonne stellen", tr: "Güneşe koy" }, // NEW
      say: { de: "Ich stelle den Topf an die Sonne.", tr: "Saksıyı güneşe koyuyorum." }, // NEW
    },
  },

  // Practice: making tea
  tea: {
    title: { de: "Opas Tee", tr: "Dedenin çayı" }, // NEW
    intro: {
      de: "Opa möchte einen Tee. Ich mache ihn, genau nach deinen Karten.",
      tr: "Dede çay istiyor. Çayı yapıyorum, tam senin kartlarına göre.",
    }, // NEW
    done: {
      de: "Opa trinkt seinen Tee. Wasser kochen und Tasse hinstellen darfst du tauschen. Aber das Eingiessen kommt nach beiden.",
      tr: "Dede çayını içiyor. Suyu kaynatmakla fincanı koymanın yerini değiştirebilirsin. Ama suyu dökmek ikisinden sonra gelir.",
    }, // NEW
    boil: {
      label: { de: "Wasser kochen", tr: "Suyu kaynat" }, // NEW
      say: { de: "Ich koche das Wasser. Blubb, blubb!", tr: "Suyu kaynatıyorum. Fokur fokur!" }, // NEW
    },
    cup: {
      label: { de: "Tasse hinstellen", tr: "Fincanı koy" }, // NEW
      say: { de: "Ich stelle die Tasse hin.", tr: "Fincanı koyuyorum." }, // NEW
      late: {
        pour: { de: "Ich stelle die Tasse hin. Mitten in die Pfütze!", tr: "Fincanı koyuyorum. Tam su birikintisinin ortasına!" }, // NEW
      },
    },
    bag: {
      label: { de: "Teebeutel hinein", tr: "Poşet çayı koy" }, // NEW
      say: { de: "Ich hänge den Teebeutel in die Tasse.", tr: "Poşet çayı fincana koyuyorum." }, // NEW
      needs: {
        cup: { de: "Ich lege den Teebeutel hin. Oh, auf den Tisch! Die Tasse fehlt noch.", tr: "Poşet çayı koyuyorum. Aa, masaya! Fincan eksik." }, // NEW
      },
    },
    pour: {
      label: { de: "Wasser eingiessen", tr: "Suyu dök" }, // NEW
      say: { de: "Ich giesse das heisse Wasser ein.", tr: "Sıcak suyu döküyorum." }, // NEW
      needs: {
        cup: {
          de: "Ich giesse ein. Oh nein, alles läuft über den Tisch! Die Tasse fehlt noch.",
          tr: "Suyu döküyorum. Eyvah, hepsi masaya akıyor! Fincan eksik.",
        }, // NEW
        boil: { de: "Ich giesse ein. Brrr, das Wasser ist ja kalt! Es muss zuerst kochen.", tr: "Suyu döküyorum. Brrr, su soğuk! Önce kaynaması lazım." }, // NEW
      },
    },
  },

  // Practice: feeding the cat
  cat: {
    title: { de: "Die Katze füttern", tr: "Kediyi beslemek" }, // NEW
    intro: {
      de: "Omas Katze hat Hunger. Ich füttere sie, genau nach deinen Karten.",
      tr: "Babaannenin kedisi acıkmış. Onu besliyorum, tam senin kartlarına göre.",
    }, // NEW
    goal: { de: "Die Katze möchte 3 Löffel Futter.", tr: "Kedi 3 kaşık mama istiyor." }, // NEW
    done: {
      de: "Die Katze schnurrt! Napf und Dose darfst du tauschen. Aber das Rufen kommt zum Schluss.",
      tr: "Kedi mırlıyor! Kapla kutunun yerini değiştirebilirsin. Ama kediyi en son çağırırız.",
    }, // NEW
    bowl: {
      label: { de: "Napf hinstellen", tr: "Kabı koy" }, // NEW
      say: { de: "Ich stelle den Napf hin.", tr: "Mama kabını koyuyorum." }, // NEW
      late: {
        spoon: { de: "Ich stelle den Napf hin. Oh, oben auf das Futter!", tr: "Kabı koyuyorum. Aa, mamanın üstüne!" }, // NEW
      },
    },
    can: {
      label: { de: "Dose öffnen", tr: "Kutuyu aç" }, // NEW
      say: { de: "Ich öffne die Dose. Klack!", tr: "Kutuyu açıyorum. Çat!" }, // NEW
    },
    spoon: {
      label: { de: "Futter löffeln", tr: "Mamayı kaşıkla" }, // NEW
      say: { de: "Ich löffle Futter in den Napf.", tr: "Kaba bir kaşık mama koyuyorum." }, // NEW
      needs: {
        bowl: { de: "Ich löffle Futter. Platsch, auf den Boden! Der Napf fehlt noch.", tr: "Mamayı kaşıklıyorum. Şap, yere! Kap eksik." }, // NEW
        can: { de: "Ich will Futter löffeln. Aber die Dose ist ja noch zu!", tr: "Mama koymak istiyorum. Ama kutu daha kapalı!" }, // NEW
      },
    },
    call: {
      label: { de: "Katze rufen", tr: "Kediyi çağır" }, // NEW
      say: { de: "Ich rufe die Katze. Komm, Mieze!", tr: "Kediyi çağırıyorum. Pisi pisi, gel!" }, // NEW
      needs: {
        spoon: { de: "Ich rufe die Katze. Sie kommt, und der Napf ist leer. Miau?", tr: "Kediyi çağırıyorum. Geliyor ama kap boş. Miyav?" }, // NEW
      },
    },
  },

  // Finding the way: extra examples and practice
  slotTaken: { de: "Da liegt schon eine Karte. Such einen freien Platz.", tr: "Orada zaten bir kart var. Boş bir yer bul." }, // NEW
  more: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  exTry: {
    de: "Ich habe die Karten schon hingelegt. Drück «Los» und schau, ob es klappt.",
    tr: "Kartları ben dizdim bile. «Başla» düğmesine bas ve bak, oluyor mu.",
  }, // NEW
  exFix: {
    de: "Hmm, da ist etwas schiefgegangen. Kannst du meine Reihe reparieren? Klick eine Karte in der Reihe an, dann geht sie zurück. Leg sie neu hin und drück «Los».",
    tr: "Hmm, bir şeyler ters gitti. Sıramı düzeltebilir misin? Sıradaki bir karta tıklarsan geri gider. Onu yeniden yerleştir ve «Başla» düğmesine bas.",
  }, // NEW

  // Extra example: Oma's tea
  omaTea: {
    title: { de: "Omas Tee", tr: "Babaannenin çayı" }, // NEW
    intro: {
      de: "Oma möchte jetzt auch einen Tee. Das Wasser im Kocher ist schon heiss.",
      tr: "Babaanne de şimdi çay istiyor. Su ısıtıcıdaki su zaten sıcak.",
    }, // NEW
    done: {
      de: "Oma trinkt ihren Tee. Die Tasse muss zuerst dastehen. Teebeutel, Wasser und Keks darfst du tauschen.",
      tr: "Babaanne çayını içiyor. Önce fincan orada olmalı. Poşet çay, su ve kurabiyenin yerini değiştirebilirsin.",
    }, // NEW
    cup: {
      label: { de: "Tasse hinstellen", tr: "Fincanı koy" }, // NEW
      say: { de: "Ich stelle die Tasse hin.", tr: "Fincanı koyuyorum." }, // NEW
    },
    bag: {
      label: { de: "Teebeutel hinein", tr: "Poşet çayı koy" }, // NEW
      say: { de: "Ich hänge den Teebeutel in die Tasse.", tr: "Poşet çayı fincana koyuyorum." }, // NEW
      needs: {
        cup: { de: "Ich lege den Teebeutel hin. Oh, auf den Tisch! Die Tasse fehlt noch.", tr: "Poşet çayı koyuyorum. Aa, masaya! Fincan eksik." }, // NEW
      },
    },
    pour: {
      label: { de: "Wasser eingiessen", tr: "Suyu dök" }, // NEW
      say: { de: "Ich giesse das heisse Wasser ein.", tr: "Sıcak suyu döküyorum." }, // NEW
      needs: {
        cup: {
          de: "Ich giesse ein. Oh nein, alles läuft über den Tisch! Die Tasse fehlt noch.",
          tr: "Suyu döküyorum. Eyvah, hepsi masaya akıyor! Fincan eksik.",
        }, // NEW
      },
    },
    cookie: {
      label: { de: "Keks dazulegen", tr: "Kurabiye koy" }, // NEW
      say: { de: "Ich lege einen Keks neben die Tasse. Mmh!", tr: "Fincanın yanına bir kurabiye koyuyorum. Mmm!" }, // NEW
    },
  },

  // Extra example: dressing the teddy for the snow
  snow: {
    title: { de: "Ab in den Schnee", tr: "Kara çıkıyoruz" }, // NEW
    intro: {
      de: "Draussen schneit es! Der Teddy will in den Schnee. Ich ziehe ihn warm an.",
      tr: "Dışarıda kar yağıyor! Ayıcık kara çıkmak istiyor. Onu sıcacık giydiriyorum.",
    }, // NEW
    done: {
      de: "Der Teddy ist warm angezogen! Die Mütze darf an jeden Platz. Aber der Pullover kommt vor der Jacke.",
      tr: "Ayıcık sıcacık giyindi! Bere her yere gelebilir. Ama kazak montdan önce gelir.",
    }, // NEW
    sweater: {
      label: { de: "Pullover anziehen", tr: "Kazağı giy" }, // NEW
      say: { de: "Ich ziehe den Pullover an.", tr: "Kazağı giydiriyorum." }, // NEW
      late: {
        jacket: { de: "Ich ziehe den Pullover an. Über die Jacke! Das ist viel zu eng.", tr: "Kazağı giydiriyorum. Montun üstüne! Bu çok dar." }, // NEW
      },
    },
    jacket: {
      label: { de: "Jacke anziehen", tr: "Montu giy" }, // NEW
      say: { de: "Ich ziehe die Jacke an. Schön warm!", tr: "Montu giydiriyorum. Sıcacık!" }, // NEW
    },
    hat: {
      label: { de: "Mütze aufsetzen", tr: "Bereyi tak" }, // NEW
      say: { de: "Ich setze die Mütze auf.", tr: "Bereyi takıyorum." }, // NEW
    },
  },
};
