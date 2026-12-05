// Story text. Story 1 and story 7 lines come from docs/archive/proposals/language-modules.md, Part B.
// Lines marked NEW were written for this prototype and have not been reviewed by a native speaker.
export type Lang = "de" | "tr";

export const t = {
  greeting: { de: "Miau! Schön, dass du da bist.", tr: "Miyav! İyi ki geldin." },
  moduleTitle: { de: "Spielt die Reihenfolge eine Rolle?", tr: "Sıra önemli mi?" },
  moduleIntro: {
    de: "Miau! Spielt die Reihenfolge eine Rolle? Komm, wir finden es heraus!",
    tr: "Miyav! Sıra önemli mi? Gel, birlikte bulalım!",
  },
  start: { de: "Los geht's!", tr: "Hadi başlayalım!" }, // NEW
  next: { de: "Weiter", tr: "Devam" },
  replay: { de: "Nochmal hören", tr: "Tekrar dinle" },
  same: { de: "gleich", tr: "aynı" },
  different: { de: "anders", tr: "farklı" },
  whyPrompt: { de: "Warum ist das so? Wähle einen Grund.", tr: "Peki neden? Bir sebep seç." },
  modulePraise: {
    de: "Du denkst wie eine richtige Forscherin!",
    tr: "Tıpkı gerçek bir kâşif gibi düşünüyorsun!",
  },
  goodbye: {
    de: "Ich bin ein bisschen müde. Danke fürs Mitdenken! Bis bald.",
    tr: "Biraz uykum geldi. Benimle düşündüğün için teşekkürler! Görüşürüz.",
  },
  papa: { de: "Papa", tr: "Baba" },
  mama: { de: "Mama", tr: "Anne" },
  papaFirst: { de: "Zuerst Papa", tr: "Önce baba" }, // NEW
  mamaFirst: { de: "Zuerst Mama", tr: "Önce anne" }, // NEW
  waitPapa: { de: "Zuerst gibt Papa.", tr: "Önce baba veriyor." }, // NEW
  waitMama: { de: "Zuerst gibt Mama.", tr: "Önce anne veriyor." }, // NEW
  countHint: { de: "Klick auf einen Korb, dann zählen wir.", tr: "Bir sepete tıkla, birlikte sayalım." }, // NEW

  s1Scene: {
    de: "Miau! Papa gibt dir 2 Äpfel. Dann gibt dir Mama 3 Äpfel.",
    tr: "Miyav! Baba sana 2 elma veriyor. Sonra anne sana 3 elma veriyor.",
  },
  s1Scene2: {
    de: "Und jetzt andersherum: Zuerst gibt dir Mama 3 Äpfel, dann Papa 2.",
    tr: "Şimdi tersini yapalım: Önce anne 3 elma veriyor, sonra baba 2 elma.",
  },
  s1Do: { de: "Leg die Äpfel in deinen Korb.", tr: "Elmaları sepetine koy." },
  s1Question: {
    de: "Zähl nach: Hast du beide Male gleich viele Äpfel? Gleich oder anders?",
    tr: "Say bakalım: İkisinde de aynı sayıda elma var mı? Aynı mı, farklı mı?",
  },
  s1WhyA: { de: "Es sind die gleichen Äpfel. Nur die Reihenfolge ist anders.", tr: "Elmalar aynı. Sadece sıra farklı." },
  s1WhyB: { de: "Mama gibt mehr, darum muss sie zuerst kommen.", tr: "Anne daha çok veriyor, o yüzden önce o vermeli." },
  s1WhyC: { de: "Wer zuerst gibt, gibt mehr.", tr: "Önce veren daha çok vermiş olur." },
  s1Right: {
    de: "Schnurr! Genau! 2 plus 3 gibt 5. 3 plus 2 gibt auch 5. Beim Zusammenzählen spielt die Reihenfolge keine Rolle.",
    tr: "Mır mır! Bildin! 2 artı 3, 5 eder. 3 artı 2 de 5 eder. Toplarken sıra önemli değil.",
  },
  s1GentleSame: {
    de: "Hmm, lass uns zusammen zählen. Eins, zwei, drei, vier, fünf. Und im anderen Korb?",
    tr: "Hmm, hadi birlikte sayalım. Bir, iki, üç, dört, beş. Peki öbür sepette?",
  },
  s1GentleWhy: {
    de: "Hmm, schau noch einmal. Sind es andere Äpfel, oder nur eine andere Reihenfolge?",
    tr: "Hmm, bir daha bak. Elmalar mı farklı, yoksa sadece sıra mı?",
  },

  s7Scene: {
    de: "Miau! Ich habe etwas herausgefunden! Beim Zusammenzählen ist die Reihenfolge egal. Also ist 7 minus 3 das Gleiche wie 3 minus 7. Stimmt doch, oder?",
    tr: "Miyav! Bir şey keşfettim! Toplarken sıra önemli değil. O zaman 7 eksi 3, 3 eksi 7 ile aynı. Değil mi?",
  },
  s7Scene1: {
    de: "Komm, wir probieren es mit meinen Fischen aus. Ich habe 7 Fische. Ich esse 3.",
    tr: "Gel, balıklarımla deneyelim. 7 balığım var. Üçünü yiyorum.",
  },
  s7Scene2: { de: "Jetzt habe ich 3 Fische. Ich will 7 essen.", tr: "Şimdi 3 balığım var. 7 balık yemek istiyorum." },
  s7Do: { de: "Nimm die Fische vom Teller.", tr: "Balıkları tabaktan al." },
  s7Left4: { de: "Mmh! Es bleiben 4 Fische.", tr: "Mmm! 4 balık kaldı." }, // NEW
  s7Empty: { de: "Oh! Mein Teller ist leer!", tr: "Aa! Tabağım boş!" },
  s7Question: {
    de: "Hat KI-tty recht? Ist 7 minus 3 gleich wie 3 minus 7? Gleich oder anders?",
    tr: "KI-tty haklı mı? 7 eksi 3, 3 eksi 7 ile aynı mı? Aynı mı, farklı mı?",
  },
  s7WhyA: { de: "Mit 3 Fischen kann KI-tty keine 7 essen.", tr: "3 balıkla 7 balık yenmez." },
  s7WhyB: { de: "Wegnehmen ist wie Zusammenzählen.", tr: "Çıkarmak da toplamak gibidir." },
  s7WhyC: { de: "Wenn KI-tty schneller isst, geht es.", tr: "KI-tty hızlı yerse olur." },
  s7Right: {
    de: "Oh! Da habe ich mich vertan. Danke, dass du mir hilfst! 7 Fische, 3 gegessen: Es bleiben 4. Aber mit 3 Fischen kann ich keine 7 essen.",
    tr: "Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler! 7 balıktan üçünü yersem 4 kalır. Ama elimde 3 balık varken 7 balık yiyemem.",
  },
  s7GentleSame: {
    de: "Juhu, du denkst wie ich! Aber warte. Lass uns zählen. Ich habe 3 Fische. Ich esse einen. Noch einen. Noch einen. Oh, mein Teller ist leer! Wo sind die anderen 4?",
    tr: "Yaşasın, sen de benim gibi düşünüyorsun! Ama dur. Hadi sayalım. 3 balığım var. Birini yiyorum. Birini daha. Birini daha. Aa, tabağım boş! Diğer dördü nerede?",
  },
  s7GentleWhy: { de: "Hmm, wie viele Fische habe ich? Und wie viele will ich essen?", tr: "Hmm, kaç balığım var? Kaç balık yemek istiyorum?" },

  sneeze: { de: "Hatschi!", tr: "Hapşu!" },
  wake: { de: "Miau? Ich bin wach!", tr: "Miyav? Uyandım!" }, // NEW
  playAgain: { de: "Nochmal spielen", tr: "Tekrar oyna" }, // NEW
  sound: { de: "Ton", tr: "Ses" }, // NEW
  calm: { de: "Ruhig", tr: "Sakin" }, // NEW
} satisfies Record<string, Record<Lang, string>>;

export type Key = keyof typeof t;
