// Story 7, KI-tty is wrong about 7 - 3 and 3 - 7. Lines without a mark come from prototype/src/text.ts
// (reviewed module text); NEW lines are drafts without a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";
import { count, one } from "../../kit/numbers.ts";

const FISH = { de: ["Fisch", "Fische"], tr: "balık" } as const;

export const T = {
  title: { de: "Ist 7 minus 3 das Gleiche wie 3 minus 7?", tr: "7 eksi 3, 3 eksi 7 ile aynı mı?" }, // NEW
  scene: {
    de: "Miau! Ich habe etwas herausgefunden! Beim Zusammenzählen darf ich tauschen: Es kommt gleich viel heraus. Also ist 7 minus 3 das Gleiche wie 3 minus 7. Stimmt doch, oder?",
    tr: "Miyav! Bir şey keşfettim! Toplarken sayıların yerini değiştirebilirim: Sonuç aynı kalır. O zaman 7 eksi 3, 3 eksi 7 ile aynı. Değil mi?", // neg-ok: tag question on her claim to judge
  },
  scene1: {
    de: "Komm, wir probieren es mit meinen Fischen aus. Ich habe 7 Fische. Ich esse 3.",
    tr: "Gel, balıklarımla deneyelim. 7 balığım var. Üçünü yiyorum.",
  },
  scene2: { de: "Jetzt habe ich 3 Fische. Ich will 7 essen.", tr: "Şimdi 3 balığım var. 7 balık yemek istiyorum." },
  doIt: { de: "Zieh einen Fisch zu KI-tty, oder klick ihn an.", tr: "Bir balığı KI-tty'ye sürükle ya da üstüne tıkla." }, // NEW (was "Nimm die Fische vom Teller.")
  left4: { de: "Mmh! Es bleiben 4 Fische.", tr: "Mmm! 4 balık kaldı." }, // NEW
  empty: { de: "Oh! Mein Teller ist leer!", tr: "Aa! Tabağım boş!" },
  question: {
    de: "Hat KI-tty recht? Ist 7 minus 3 gleich wie 3 minus 7? Gleich oder anders?",
    tr: "KI-tty haklı mı? 7 eksi 3, 3 eksi 7 ile aynı mı? Aynı mı, farklı mı?",
  },
  whyA: { de: "Von 3 Fischen kann KI-tty höchstens 3 essen.", tr: "KI-tty 3 balıktan en fazla 3 balık yiyebilir." },
  whyB: { de: "Wegnehmen ist wie Zusammenzählen.", tr: "Çıkarmak da toplamak gibidir." },
  whyC: { de: "Wenn KI-tty schneller isst, geht es.", tr: "KI-tty daha hızlı yerse olur." },
  right: {
    de: "Oh! Da habe ich mich vertan. Danke, dass du mir hilfst! 7 Fische, 3 gegessen: Es bleiben 4. Aber von 3 Fischen kann ich höchstens 3 essen.",
    tr: "Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler! 7 balıktan üçünü yersem 4 kalır. Ama 3 balıktan en fazla 3 balık yiyebilirim.",
  },
  gentleSame: {
    de: "Juhu, du denkst wie ich! Aber warte. Lass uns zählen. Ich habe 3 Fische. Ich esse einen. Noch einen. Noch einen. Oh, mein Teller ist leer! Wo sind die anderen 4?",
    tr: "Yaşasın, sen de benim gibi düşünüyorsun! Ama dur. Hadi sayalım. 3 balığım var. Birini yiyorum. Birini daha. Birini daha. Aa, tabağım boş! Diğer dördü nerede?",
  },
  gentleWhyC: { de: "Hmm, wie viele Fische habe ich? Und wie viele will ich essen?", tr: "Hmm, kaç balığım var? Kaç balık yemek istiyorum?" },
  gentleWhyB: {
    de: "Hmm, beim Zusammenzählen kommt etwas dazu. Beim Wegnehmen wird es weniger. Schau: 7 Fische, 3 gegessen, 4 bleiben.",
    tr: "Hmm, toplarken bir şey eklenir. Çıkarırken azalır. Bak: 7 balık, 3'ü yendi, 4 kaldı.",
  }, // NEW
  idea: { de: "Beim Wegnehmen spielt die Reihenfolge eine Rolle.", tr: "Çıkarırken sıra önemlidir." }, // NEW
  useful: {
    de: "Das ist wichtig: Wenn du 3 Murmeln hast, kannst du höchstens 3 verschenken.",
    tr: "Bu önemli: 3 bilyen varsa, en fazla 3 bilye hediye edebilirsin.",
  }, // NEW
  fish: { de: "Fisch für KI-tty", tr: "KI-tty için balık" }, // NEW

  // Practice
  pScene: (have: number, want: number): Bi => ({
    de: `Neue Fische! Ich habe ${have} Fische und will ${want} essen. Was passiert?`,
    tr: `Yeni balıklar! ${have} balığım var ve ${want} balık yemek istiyorum. Ne olur?`,
  }), // NEW
  guessLeft: { de: "Es bleiben Fische übrig.", tr: "Balık artar." }, // NEW
  guessExact: { de: "Der Teller wird genau leer.", tr: "Tabak tam boşalır." }, // NEW
  guessShort: { de: "Es sind zu wenig Fische.", tr: "Balık az gelir." }, // NEW
  pFeed: {
    de: "Jetzt füttere mich, dann sehen wir es. Zieh einen Fisch zu mir, oder klick ihn an.",
    tr: "Şimdi beni besle, görelim. Bir balığı bana sürükle ya da üstüne tıkla.",
  }, // NEW
  pYes: { de: "Das hast du vorher gewusst!", tr: "Bunu önceden bildin!" }, // NEW
  pLook: (have: number, want: number): Bi => ({
    de: `Hmm, vergleich mal: ${have} Fische auf dem Teller, und ich will ${want} essen.`,
    tr: `Hmm, karşılaştır: Tabakta ${have} balık var, ben ${want} balık yemek istiyorum.`,
  }), // NEW
  pLeft: (have: number, want: number): Bi => {
    const r = have - want;
    return {
      de: r === 1 ? `Es bleibt 1 Fisch. ${have} minus ${want} gibt 1.` : `Es bleiben ${r} Fische. ${have} minus ${want} gibt ${r}.`,
      tr: `${r} balık kaldı. ${have} eksi ${want}, ${r} eder.`,
    };
  }, // NEW
  pExact: (have: number): Bi => ({
    de: `Der Teller ist genau leer. ${have} minus ${have} gibt 0.`,
    tr: `Tabak tam boş. ${have} eksi ${have}, 0 eder.`,
  }), // NEW
  pShort: (have: number, want: number): Bi => ({
    de: `Oh! Mein Teller ist leer. ${want} Fische sind mehr als ${have}.`,
    tr: `Aa! Tabağım boş. ${want} balık, ${have} balıktan fazla.`,
  }), // NEW

  // Two more worked examples: the same idea with stairs and with pocket money.
  more: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  sameIdea: {
    de: "Siehst du? Wie bei den Fischen: Beim Wegnehmen spielt die Reihenfolge eine Rolle.",
    tr: "Gördün mü? Balıklardaki gibi: Çıkarırken sıra önemlidir.",
  }, // NEW
  stairsA: {
    de: "Noch ein Beispiel! Ich stehe auf der Treppe, oben auf Stufe 5. Ich gehe 2 Stufen hinunter.",
    tr: "Bir örnek daha! Merdivendeyim, en üstte, 5. basamaktayım. 2 basamak aşağı iniyorum.",
  }, // NEW
  stairsDo: { de: "Zieh mich eine Stufe hinunter, oder klick mich an.", tr: "Beni bir basamak aşağı sürükle ya da üstüme tıkla." }, // NEW
  stairsLeft: { de: "Ich stehe auf Stufe 3. 5 minus 2 gibt 3.", tr: "3. basamaktayım. 5 eksi 2, 3 eder." }, // NEW
  stairsB: {
    de: "Jetzt stehe ich auf Stufe 2. Ich will 5 Stufen hinunter.",
    tr: "Şimdi 2. basamaktayım. 5 basamak aşağı inmek istiyorum.",
  }, // NEW
  stairsEnd: {
    de: "Oh! Ich bin schon ganz unten, auf dem Boden. Von Stufe 2 komme ich höchstens 2 Stufen hinunter.",
    tr: "Aa! Zaten en aşağıdayım, zemindeyim. 2. basamaktan en fazla 2 basamak aşağı inebilirim.",
  }, // NEW
  token: { de: "KI-tty auf der Treppe", tr: "Merdivendeki KI-tty" }, // NEW
  step: (n: number): Bi => (n === 0 ? { de: "Boden", tr: "Zemin" } : { de: `Stufe ${n}`, tr: `${n}. basamak` }), // NEW
  moneyA: {
    de: "Noch ein Beispiel! Ich habe 8 Franken Taschengeld. Der Ball kostet 5 Franken.",
    tr: "Bir örnek daha! 8 lira harçlığım var. Top 5 lira.",
  }, // NEW
  moneyDo: { de: "Zieh eine Münze in die Kasse, oder klick sie an.", tr: "Bir parayı kasaya sürükle ya da üstüne tıkla." }, // NEW
  moneyLeft: { de: "Ich habe den Ball! Es bleiben 3 Franken. 8 minus 5 gibt 3.", tr: "Topu aldım! 3 liram kaldı. 8 eksi 5, 3 eder." }, // NEW
  moneyB: { de: "Jetzt habe ich 5 Franken. Der Drachen kostet 8 Franken.", tr: "Şimdi 5 liram var. Uçurtma 8 lira." }, // NEW
  moneyEnd: {
    de: "Oh! Mein Portemonnaie ist leer. Der Drachen kostet 8 Franken. 5 Franken sind zu wenig.",
    tr: "Aa! Cüzdanım boş. Uçurtma 8 lira. 5 lira az gelir.",
  }, // NEW
  coin: { de: "Münze, 1 Franken", tr: "Madeni para, 1 lira" }, // NEW
  till: { de: "Kasse", tr: "Kasa" }, // NEW
  price: (n: number): Bi => ({ de: `${n} Franken`, tr: `${n} lira` }), // NEW

  // Steep practice: big numbers in boxes of 100, bundles of 10 and single fish (123 - 14 against 14 - 123).
  bigA: (have: number, want: number): Bi => ({
    de: `Grosse Zahlen! Ich habe ${have} Fische: ${partsDe(have)}. Ich will ${want} essen.`,
    tr: `Büyük sayılar! ${have} balığım var: ${partsTr(have)}. ${want} balık yemek istiyorum.`,
  }), // NEW
  bigDo: { de: "Zieh Fische, Bündel oder Kisten zu KI-tty.", tr: "Balıkları, desteleri ya da kasaları KI-tty'ye sürükle." }, // NEW
  bigNeed: { de: "Ich will noch:", tr: "Daha istediğim:" }, // NEW
  openTen: {
    de: "Oh, ich brauche einzelne Fische! Mach ein Bündel auf: Drück auf Bündel aufmachen. Aus 1 Bündel werden 10 einzelne Fische.",
    tr: "Aa, tek balık lazım! Bir desteyi aç: Desteyi aç'a bas. 1 desteden 10 tek balık çıkar.",
  }, // NEW
  openHundred: {
    de: "Oh, ich brauche Bündel! Mach eine Kiste auf: Drück auf Kiste aufmachen. Aus 1 Kiste werden 10 Bündel.",
    tr: "Aa, deste lazım! Bir kasayı aç: Kasayı aç'a bas. 1 kasadan 10 deste çıkar.",
  }, // NEW
  opened10: { de: "Schau: 10 einzelne Fische!", tr: "Bak: 10 tek balık!" }, // NEW
  opened100: { de: "Schau: 10 Bündel mit je 10 Fischen!", tr: "Bak: 10'ar balıklık 10 deste!" }, // NEW
  bigLeft: (have: number, want: number): Bi => ({
    de: `Mmh, satt! Es bleiben ${have - want} Fische. ${have} minus ${want} gibt ${have - want}.`, // num-ok: 101-199 minus 11-99 leaves at least 2
    tr: `Mmm, doydum! ${have - want} balık kaldı. ${have} eksi ${want}, ${have - want} eder.`,
  }), // NEW
  bigB: (have: number, want: number): Bi => ({
    de: `Und jetzt umgekehrt! Ich habe ${have} Fische und will ${want} essen. Was passiert?`,
    tr: `Şimdi tersi! ${have} balığım var ve ${want} balık yemek istiyorum. Ne olur?`,
  }), // NEW
  bigLook: (have: number, want: number): Bi => ({
    de: `Hmm, vergleich mal: ${have} sind ${partsDe(have)}. ${want} sind ${partsDe(want)}.`, // num-ok: the subjects are 11 to 199
    tr: `Hmm, karşılaştır: ${have} demek ${partsTr(have)}. ${want} demek ${partsTr(want)}.`,
  }), // NEW
  // `rest`: how many she still wants; `left`: how many are still on the plate (fewer than `rest`).
  bigShort: (have: number, want: number, rest: number, left: number): Bi =>
    left === 0
      ? {
          de: `Oh! Mein Teller ist leer, und ich will ${count(rest, FISH).de} mehr. ${want} Fische sind mehr als ${have}.`,
          tr: `Aa! Tabağım boş, ama daha ${rest} balık istiyorum. ${want} balık, ${have} balıktan fazla.`,
        }
      : {
          de: `Oh! Ich will ${count(rest, FISH).de} mehr, und ${count(left, FISH).de} ${one(left, "liegt", "liegen")} noch auf dem Teller. ${want} Fische sind mehr als ${have}.`,
          tr: `Aa! Daha ${rest} balık istiyorum, tabakta ${left} balık kaldı. ${want} balık, ${have} balıktan fazla.`,
        }, // NEW (reworded: says what is really missing)
  bigEnd: (big: number, small: number): Bi => ({
    de: `${big} minus ${small} geht. ${small} minus ${big} geht nicht. Auch bei grossen Zahlen spielt die Reihenfolge eine Rolle.`, // neg-ok: the fact taught
    tr: `${big} eksi ${small} olur. ${small} eksi ${big} olmaz. Büyük sayılarda da sıra önemlidir.`, // neg-ok: the fact taught
  }), // NEW
  crate: { de: "Kiste mit 100 Fischen", tr: "100 balıklık kasa" }, // NEW
  bundle: { de: "Bündel mit 10 Fischen", tr: "10 balıklık deste" }, // NEW
  openCrate: { de: "Kiste aufmachen", tr: "Kasayı aç" }, // NEW
  openBundle: { de: "Bündel aufmachen", tr: "Desteyi aç" }, // NEW

  // What to do now: KI-tty's instructions, the hints under the scene and the "Was soll ich tun?" lines.
  feed7: { de: "Gib mir 3 Fische. Zieh einen Fisch zu mir, oder klick ihn an.", tr: "Bana 3 balık ver. Bir balığı bana sürükle ya da üstüne tıkla." }, // NEW
  feed3: {
    de: "Gib mir alle Fische, einen nach dem anderen. Zieh sie zu mir, oder klick sie an.",
    tr: "Bana bütün balıkları tek tek ver. Onları bana sürükle ya da üstlerine tıkla.",
  }, // NEW
  toNext: { de: "Drück auf Weiter.", tr: "Devam'a bas." }, // NEW
  helpIntro: {
    de: "KI-tty glaubt: 7 minus 3 ist gleich wie 3 minus 7. Wir probieren es aus. Drück auf Weiter.",
    tr: "KI-tty, 7 eksi 3'ün 3 eksi 7 ile aynı olduğunu düşünüyor. Hadi deneyelim. Devam'a bas.",
  }, // NEW
  helpSeven: {
    de: "Ich will 3 Fische essen. Nimm einen Fisch vom Teller und zieh ihn zu mir. Du kannst ihn auch einfach anklicken.",
    tr: "3 balık yemek istiyorum. Tabaktan bir balık al ve bana sürükle. İstersen sadece üstüne de tıklayabilirsin.",
  }, // NEW
  helpThree: {
    de: "Ich will 7 Fische essen. Gib mir einen Fisch nach dem anderen. Zieh ihn zu mir, oder klick ihn an.",
    tr: "7 balık yemek istiyorum. Bana balıkları tek tek ver. Bana sürükle ya da üstüne tıkla.",
  }, // NEW
  helpNext: { de: "Gut gemacht! Jetzt geht es weiter. Drück unten auf Weiter.", tr: "Aferin! Şimdi devam ediyoruz. Aşağıdaki Devam'a bas." }, // NEW
  helpDecide: {
    de: "Du entscheidest. Ist 7 minus 3 das Gleiche wie 3 minus 7? Drück auf gleich oder auf anders.",
    tr: "Sen karar ver. 7 eksi 3, 3 eksi 7 ile aynı mı? Aynı'ya ya da farklı'ya bas.",
  }, // NEW
  decideHint: { de: "Drück auf gleich oder anders.", tr: "Aynı ya da farklı'ya bas." }, // NEW
  decideAgain: { de: "Was meinst du jetzt? Gleich oder anders?", tr: "Şimdi ne dersin? Aynı mı, farklı mı?" }, // NEW
  helpWhy: {
    de: "Du wählst. Schau dir die drei Karten an. Drück auf den Grund, der stimmt.",
    tr: "Sen seç. Üç karta bak. Doğru sebebe bas.",
  }, // NEW
  whyHint: { de: "Drück auf eine Karte.", tr: "Bir karta bas." }, // NEW
  whyAgain: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
  choose: {
    de: "Willst du noch ein Beispiel? Oder willst du üben? Du wählst.",
    tr: "Bir örnek daha ister misin? Yoksa alıştırma mı yapmak istersin? Sen seç.",
  }, // NEW
  chooseHint: { de: "Wähl: noch ein Beispiel oder üben.", tr: "Seç: bir örnek daha ya da alıştırma." }, // NEW
  helpChoose: {
    de: "Du darfst wählen. Drück auf Noch ein Beispiel. Oder drück auf Jetzt üben.",
    tr: "Sen seçebilirsin. Bir örnek daha'ya bas. Ya da Şimdi dene'ye bas.",
  }, // NEW
  helpStairs: {
    de: "Ich stehe auf einer Stufe. Zieh mich auf die Stufe gleich darunter. Oder klick mich an, dann hüpfe ich hinunter.",
    tr: "Bir basamaktayım. Beni hemen alttaki basamağa sürükle. Ya da üstüme tıkla, aşağı zıplarım.",
  }, // NEW
  helpMoney: {
    de: "Ich bezahle mit meinen Münzen. Nimm eine Münze aus dem Portemonnaie und zieh sie in die Kasse. Oder klick sie an.",
    tr: "Paralarımla ödüyorum. Cüzdandan bir para al ve kasaya sürükle. Ya da üstüne tıkla.",
  }, // NEW
  guessHint: { de: "Wähl, was du glaubst.", tr: "Ne düşündüğünü seç." }, // NEW
  helpGuess: {
    de: "Was glaubst du? Bleiben Fische übrig, wird der Teller genau leer, oder sind es zu wenig Fische? Drück auf eine Karte.",
    tr: "Ne dersin? Balık artar mı, tabak tam boşalır mı, yoksa balık az mı gelir? Bir karta bas.",
  }, // NEW
  helpFeed: {
    de: "Gib mir einen Fisch nach dem anderen. Zieh ihn zu mir, oder klick ihn an. Dann siehst du, was passiert.",
    tr: "Bana balıkları tek tek ver. Bana sürükle ya da üstüne tıkla. O zaman ne olduğunu görürsün.",
  }, // NEW
  pNext: {
    de: "Du wählst: Drück auf Nochmal, dann kommen neue Zahlen. Oder auf Steiler, dann werden die Zahlen gross.",
    tr: "Sen seç: Bir daha'ya bas, yeni sayılar gelir. Ya da Daha zor'a bas, o zaman sayılar büyür.",
  }, // NEW
  pNextBig: {
    de: "Du wählst: Drück auf Nochmal, dann kommen neue grosse Zahlen. Oder auf Steiler, dann werden sie wieder klein.",
    tr: "Sen seç: Bir daha'ya bas, yeni büyük sayılar gelir. Ya da Daha zor'a bas, sayılar yine küçülür.",
  }, // NEW
  helpChoose2: {
    de: "Diese Runde ist fertig. Für neue Fische drück auf Nochmal. Mit Steiler kommen grosse Zahlen.",
    tr: "Bu tur bitti. Yeni balıklar için Bir daha'ya bas. Daha zor'a basarsan büyük sayılar gelir.",
  }, // NEW
  helpAfterBig: {
    de: "Diese Runde ist fertig. Für neue grosse Zahlen drück auf Nochmal. Mit Steiler werden sie wieder klein.",
    tr: "Bu tur bitti. Yeni büyük sayılar için Bir daha'ya bas. Daha zor'a basarsan sayılar yine küçülür.",
  }, // NEW
  afterHint: { de: "Drück auf Nochmal.", tr: "Bir daha'ya bas." }, // NEW
  helpBigEat: {
    de: "Rechts steht, wie viele Fische ich noch will. Gib mir Kisten, Bündel oder einzelne Fische. Zieh sie zu mir, oder klick sie an.",
    tr: "Sağda daha kaç balık istediğim yazıyor. Bana kasa, deste ya da tek balık ver. Bana sürükle ya da üstüne tıkla.",
  }, // NEW
  hintOpenTen: { de: "Drück auf Bündel aufmachen.", tr: "Desteyi aç'a bas." }, // NEW
  hintOpenHundred: { de: "Drück auf Kiste aufmachen.", tr: "Kasayı aç'a bas." }, // NEW
  helpOpenTen: {
    de: "Ich will noch einzelne Fische. Dafür machst du ein Bündel auf: Drück auf Bündel aufmachen. Aus 1 Bündel werden 10 einzelne Fische.",
    tr: "Hâlâ tek balık istiyorum. Bunun için bir desteyi aç: Desteyi aç'a bas. 1 desteden 10 tek balık çıkar.",
  }, // NEW
  helpOpenHundred: {
    de: "Ich brauche Bündel. Dafür machst du eine Kiste auf: Drück auf Kiste aufmachen. Aus 1 Kiste werden 10 Bündel.",
    tr: "Deste lazım. Bunun için bir kasayı aç: Kasayı aç'a bas. 1 kasadan 10 deste çıkar.",
  }, // NEW
  showOpenTen: {
    de: "Oh, ich brauche einzelne Fische! Schau zu, ich zeige es dir. Ich mache ein Bündel auf.",
    tr: "Aa, tek balık lazım! İzle, sana göstereyim. Bir desteyi açıyorum.",
  }, // NEW
  showOpenHundred: {
    de: "Oh, ich brauche Bündel! Schau zu, ich zeige es dir. Ich mache eine Kiste auf.",
    tr: "Aa, deste lazım! İzle, sana göstereyim. Bir kasayı açıyorum.",
  }, // NEW
  nowYou: {
    de: "Jetzt du! Gib mir weiter Fische. Wenn wieder etwas fehlt, machst du selbst ein Bündel oder eine Kiste auf.",
    tr: "Şimdi sen! Bana balık vermeye devam et. Yine bir şey eksik olursa, desteyi ya da kasayı sen aç.",
  }, // NEW
  showMe: { de: "Zeig es mir", tr: "Bana göster" }, // NEW
  showAsk: {
    de: "Oh, hier fehlt etwas. Das ist neu! Drück auf Zeig es mir, dann zeige ich es dir.",
    tr: "Aa, burada bir şey eksik. Bu yeni! Bana göster'e bas, sana göstereyim.",
  }, // NEW
  askHint: { de: "Drück auf Zeig es mir.", tr: "Bana göster'e bas." }, // NEW
  helpAsk: {
    de: "Hier fehlt etwas, und das ist neu. Drück unten auf Zeig es mir. Dann schaust du zu, wie ich es mache.",
    tr: "Burada bir şey eksik ve bu yeni. Aşağıdaki Bana göster'e bas. Sonra nasıl yaptığımı izle.",
  }, // NEW
};

const digits = (n: number) => [Math.floor(n / 100), Math.floor(n / 10) % 10, n % 10] as const;
const join = (parts: string[], and: string) => (parts.length < 2 ? parts.join("") : `${parts.slice(0, -1).join(", ")} ${and} ${parts[parts.length - 1]}`);

function partsDe(n: number): string {
  const [h, t, o] = digits(n);
  const p: string[] = [];
  if (h) p.push(`${h} ${h === 1 ? "Kiste" : "Kisten"} mit 100`);
  if (t) p.push(`${t} Bündel mit 10`);
  if (o) p.push(o === 1 ? "1 einzelner Fisch" : `${o} einzelne Fische`);
  return join(p, "und");
}

function partsTr(n: number): string {
  const [h, t, o] = digits(n);
  const p: string[] = [];
  if (h) p.push(`100'lük ${h} kasa`);
  if (t) p.push(`10'luk ${t} deste`);
  if (o) p.push(`${o} tek balık`);
  return join(p, "ve");
}
