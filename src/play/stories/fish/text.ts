// Story 7, KI-tty is wrong about 7 - 3 and 3 - 7. Lines without a mark come from prototype/src/text.ts
// (reviewed module text); NEW lines are drafts without a native-speaker review (ADR-0015).
import type { Bi } from "../../kit/index.ts";

export const T = {
  title: { de: "Ist 7 minus 3 das Gleiche wie 3 minus 7?", tr: "7 eksi 3, 3 eksi 7 ile aynı mı?" }, // NEW
  scene: {
    de: "Miau! Ich habe etwas herausgefunden! Beim Zusammenzählen ist die Reihenfolge egal. Also ist 7 minus 3 das Gleiche wie 3 minus 7. Stimmt doch, oder?",
    tr: "Miyav! Bir şey keşfettim! Toplarken sıra önemli değil. O zaman 7 eksi 3, 3 eksi 7 ile aynı. Değil mi?",
  },
  scene1: {
    de: "Komm, wir probieren es mit meinen Fischen aus. Ich habe 7 Fische. Ich esse 3.",
    tr: "Gel, balıklarımla deneyelim. 7 balığım var. Üçünü yiyorum.",
  },
  scene2: { de: "Jetzt habe ich 3 Fische. Ich will 7 essen.", tr: "Şimdi 3 balığım var. 7 balık yemek istiyorum." },
  doIt: { de: "Nimm die Fische vom Teller.", tr: "Balıkları tabaktan al." },
  left4: { de: "Mmh! Es bleiben 4 Fische.", tr: "Mmm! 4 balık kaldı." }, // NEW
  empty: { de: "Oh! Mein Teller ist leer!", tr: "Aa! Tabağım boş!" },
  question: {
    de: "Hat KI-tty recht? Ist 7 minus 3 gleich wie 3 minus 7? Gleich oder anders?",
    tr: "KI-tty haklı mı? 7 eksi 3, 3 eksi 7 ile aynı mı? Aynı mı, farklı mı?",
  },
  whyA: { de: "Mit 3 Fischen kann KI-tty keine 7 essen.", tr: "3 balıkla 7 balık yenmez." },
  whyB: { de: "Wegnehmen ist wie Zusammenzählen.", tr: "Çıkarmak da toplamak gibidir." },
  whyC: { de: "Wenn KI-tty schneller isst, geht es.", tr: "KI-tty hızlı yerse olur." },
  right: {
    de: "Oh! Da habe ich mich vertan. Danke, dass du mir hilfst! 7 Fische, 3 gegessen: Es bleiben 4. Aber mit 3 Fischen kann ich keine 7 essen.",
    tr: "Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler! 7 balıktan üçünü yersem 4 kalır. Ama elimde 3 balık varken 7 balık yiyemem.",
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
    de: "Das ist wichtig: Wenn du 3 Murmeln hast, kannst du keine 7 verschenken.",
    tr: "Bu önemli: 3 bilyen varsa, 7 bilye hediye edemezsin.",
  }, // NEW
  fish: { de: "Fisch für KI-tty", tr: "KI-tty için balık" }, // NEW

  // Practice
  pScene: (have: number, want: number): Bi => ({
    de: `Neue Fische! Ich habe ${have} Fische und will ${want} essen. Was passiert?`,
    tr: `Yeni balıklar! ${have} balığım var ve ${want} balık yemek istiyorum. Ne olur?`,
  }), // NEW
  guessLeft: { de: "Es bleiben Fische übrig.", tr: "Balık artar." }, // NEW
  guessExact: { de: "Der Teller wird genau leer.", tr: "Tabak tam boşalır." }, // NEW
  guessShort: { de: "Die Fische reichen nicht.", tr: "Balıklar yetmez." }, // NEW
  pFeed: { de: "Jetzt füttere mich, dann sehen wir es.", tr: "Şimdi beni besle, o zaman göreceğiz." }, // NEW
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
    de: `Oh! Mein Teller ist leer. Mit ${have} Fischen kann ich keine ${want} essen.`,
    tr: `Aa! Tabağım boş. ${have} balıkla ${want} balık yiyemem.`,
  }), // NEW

  // Two more worked examples: the same idea with stairs and with pocket money.
  more: { de: "Noch ein Beispiel", tr: "Bir örnek daha" }, // NEW
  toPractice: { de: "Zum Üben", tr: "Alıştırmaya geç" }, // NEW
  sameIdea: {
    de: "Siehst du? Wie bei den Fischen: Beim Wegnehmen spielt die Reihenfolge eine Rolle.",
    tr: "Gördün mü? Balıklardaki gibi: Çıkarırken sıra önemlidir.",
  }, // NEW
  stairsA: {
    de: "Noch ein Beispiel! Ich stehe auf der Treppe, oben auf Stufe 5. Ich gehe 2 Stufen hinunter.",
    tr: "Bir örnek daha! Merdivendeyim, en üstte, 5. basamaktayım. 2 basamak aşağı iniyorum.",
  }, // NEW
  stairsDo: { de: "Bring mich eine Stufe hinunter.", tr: "Beni bir basamak aşağı indir." }, // NEW
  stairsLeft: { de: "Ich stehe auf Stufe 3. 5 minus 2 gibt 3.", tr: "3. basamaktayım. 5 eksi 2, 3 eder." }, // NEW
  stairsB: {
    de: "Jetzt stehe ich auf Stufe 2. Ich will 5 Stufen hinunter.",
    tr: "Şimdi 2. basamaktayım. 5 basamak aşağı inmek istiyorum.",
  }, // NEW
  stairsEnd: {
    de: "Oh! Ich bin schon ganz unten. Hier gibt es keine Stufe mehr. Von Stufe 2 kann ich nicht 5 Stufen hinunter.",
    tr: "Aa! Zaten en aşağıdayım. Burada başka basamak yok. 2. basamaktan 5 basamak aşağı inemem.",
  }, // NEW
  token: { de: "KI-tty auf der Treppe", tr: "Merdivendeki KI-tty" }, // NEW
  step: (n: number): Bi => (n === 0 ? { de: "Boden", tr: "Zemin" } : { de: `Stufe ${n}`, tr: `${n}. basamak` }), // NEW
  moneyA: {
    de: "Noch ein Beispiel! Ich habe 8 Franken Taschengeld. Der Ball kostet 5 Franken.",
    tr: "Bir örnek daha! 8 lira harçlığım var. Top 5 lira.",
  }, // NEW
  moneyDo: { de: "Leg die Münzen in die Kasse.", tr: "Paraları kasaya koy." }, // NEW
  moneyLeft: { de: "Ich habe den Ball! Es bleiben 3 Franken. 8 minus 5 gibt 3.", tr: "Topu aldım! 3 liram kaldı. 8 eksi 5, 3 eder." }, // NEW
  moneyB: { de: "Jetzt habe ich 5 Franken. Der Drachen kostet 8 Franken.", tr: "Şimdi 5 liram var. Uçurtma 8 lira." }, // NEW
  moneyEnd: {
    de: "Oh! Mein Portemonnaie ist leer. Mit 5 Franken kann ich keinen Drachen für 8 Franken kaufen.",
    tr: "Aa! Cüzdanım boş. 5 lirayla 8 liralık uçurtma alamam.",
  }, // NEW
  coin: { de: "Münze, 1 Franken", tr: "Madeni para, 1 lira" }, // NEW
  till: { de: "Kasse", tr: "Kasa" }, // NEW
  price: (n: number): Bi => ({ de: `${n} Franken`, tr: `${n} lira` }), // NEW

  // Steep practice: big numbers in boxes of 100, bundles of 10 and single fish (123 - 14 against 14 - 123).
  bigA: (have: number, want: number): Bi => ({
    de: `Grosse Zahlen! Ich habe ${have} Fische: ${partsDe(have)}. Ich will ${want} essen.`,
    tr: `Büyük sayılar! ${have} balığım var: ${partsTr(have)}. ${want} balık yemek istiyorum.`,
  }), // NEW
  bigDo: { de: "Gib mir die Fische: einzelne, Bündel oder Kisten.", tr: "Balıkları bana ver: tek tek, deste ya da kasa." }, // NEW
  bigNeed: { de: "Ich will noch:", tr: "Daha istediğim:" }, // NEW
  openTen: {
    de: "Oh, zu wenig einzelne Fische! Mach ein Bündel auf: Aus 1 Bündel werden 10 einzelne Fische.",
    tr: "Aa, tek balık yetmiyor! Bir desteyi aç: 1 desteden 10 tek balık çıkar.",
  }, // NEW
  openHundred: {
    de: "Oh, zu wenig Bündel! Mach eine Kiste auf: Aus 1 Kiste werden 10 Bündel.",
    tr: "Aa, deste yetmiyor! Bir kasayı aç: 1 kasadan 10 deste çıkar.",
  }, // NEW
  opened10: { de: "Schau: 10 einzelne Fische!", tr: "Bak: 10 tek balık!" }, // NEW
  opened100: { de: "Schau: 10 Bündel mit je 10 Fischen!", tr: "Bak: 10'ar balıklık 10 deste!" }, // NEW
  bigLeft: (have: number, want: number): Bi => ({
    de: `Mmh, satt! Es bleiben ${have - want} Fische. ${have} minus ${want} gibt ${have - want}.`,
    tr: `Mmm, doydum! ${have - want} balık kaldı. ${have} eksi ${want}, ${have - want} eder.`,
  }), // NEW
  bigB: (have: number, want: number): Bi => ({
    de: `Und jetzt umgekehrt! Ich habe ${have} Fische und will ${want} essen. Was passiert?`,
    tr: `Şimdi tersi! ${have} balığım var ve ${want} balık yemek istiyorum. Ne olur?`,
  }), // NEW
  bigLook: (have: number, want: number): Bi => ({
    de: `Hmm, vergleich mal: ${have} sind ${partsDe(have)}. ${want} sind ${partsDe(want)}.`,
    tr: `Hmm, karşılaştır: ${have} demek ${partsTr(have)}. ${want} demek ${partsTr(want)}.`,
  }), // NEW
  bigShort: (have: number, want: number): Bi => ({
    de: `Oh! Hier gibt es kein Bündel und keine Kiste mehr zum Aufmachen. Mit ${have} Fischen kann ich keine ${want} essen.`,
    tr: `Aa! Açacak deste ya da kasa kalmadı. ${have} balıkla ${want} balık yiyemem.`,
  }), // NEW
  bigEnd: (big: number, small: number): Bi => ({
    de: `${big} minus ${small} geht. ${small} minus ${big} geht nicht. Auch bei grossen Zahlen spielt die Reihenfolge eine Rolle.`,
    tr: `${big} eksi ${small} olur. ${small} eksi ${big} olmaz. Büyük sayılarda da sıra önemlidir.`,
  }), // NEW
  crate: { de: "Kiste mit 100 Fischen", tr: "100 balıklık kasa" }, // NEW
  bundle: { de: "Bündel mit 10 Fischen", tr: "10 balıklık deste" }, // NEW
  openCrate: { de: "Kiste aufmachen", tr: "Kasayı aç" }, // NEW
  openBundle: { de: "Bündel aufmachen", tr: "Desteyi aç" }, // NEW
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
