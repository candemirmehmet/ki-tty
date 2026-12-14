// The kit's own lines. Lines without a mark come from prototype/src/text.ts, which took them from the
// reviewed module text; lines marked NEW are drafts that no native speaker has reviewed yet (ADR-0015).
import type { Bi } from "./types.ts";

export const KIT = {
  greeting: { de: "Miau! Schön, dass du da bist.", tr: "Miyav! İyi ki geldin." },
  homeAsk: { de: "Was wollen wir heute herausfinden? Such dir eine Geschichte aus.", tr: "Bugün neyi keşfedelim? Bir hikâye seç." }, // NEW
  doorsAsk: { de: "Welche Tür machen wir auf?", tr: "Hangi kapıyı açalım?" }, // NEW
  pickStory: { de: "Such dir eine Geschichte aus.", tr: "Bir hikâye seç." }, // NEW
  home: { de: "Nach Hause", tr: "Eve dön" }, // NEW
  start: { de: "Los geht's!", tr: "Hadi başlayalım!" }, // NEW
  next: { de: "Weiter", tr: "Devam" },
  back: { de: "Zurück", tr: "Geri" }, // NEW
  steps: { de: "Schritte", tr: "Adımlar" }, // NEW
  replay: { de: "Nochmal hören", tr: "Tekrar dinle" },
  help: { de: "Was soll ich tun?", tr: "Ne yapmalıyım?" }, // NEW
  watch: { de: "Schau zu", tr: "İzle" }, // NEW
  yourTurn: { de: "Du bist dran!", tr: "Sıra sende!" }, // NEW
  soon: { de: "Gleich bist du dran.", tr: "Birazdan sıra sende." }, // NEW
  same: { de: "gleich", tr: "aynı" },
  different: { de: "anders", tr: "farklı" },
  whyPrompt: { de: "Warum ist das so? Wähle einen Grund.", tr: "Peki neden? Bir sebep seç." },
  again: { de: "Nochmal", tr: "Bir daha" }, // NEW
  practise: { de: "Jetzt üben", tr: "Şimdi dene" }, // NEW
  steeper: { de: "Steiler", tr: "Daha zor" }, // NEW
  papa: { de: "Papa", tr: "Baba" },
  mama: { de: "Mama", tr: "Anne" },
  dede: { de: "Opa", tr: "Dede" }, // NEW
  babaanne: { de: "Oma", tr: "Babaanne" }, // NEW
  sneeze: { de: "Hatschi!", tr: "Hapşu!" },
  wake: { de: "Miau? Ich bin wach!", tr: "Miyav? Uyandım!" }, // NEW
  zzz: { de: "Zzz...", tr: "Zzz..." }, // NEW
  sound: { de: "Ton", tr: "Ses" }, // NEW
  calm: { de: "Ruhig", tr: "Sakin" }, // NEW
  calmLocked: { de: "Dein Gerät ist auf wenig Bewegung eingestellt. Darum bleibt alles ruhig.", tr: "Cihazında az hareket ayarı açık. Bu yüzden her şey sakin kalıyor." }, // NEW
  settings: { de: "Einstellungen", tr: "Ayarlar" }, // NEW
  whichCat: { de: "Welche KI-tty?", tr: "Hangi KI-tty?" }, // NEW
  voiceMissing: { de: "Auf diesem Gerät fehlt die deutsche Stimme.", tr: "Bu cihazda Türkçe ses eksik." }, // NEW
} as const satisfies Record<string, Bi>;

// The names on the doors of the home screen (categories.tsx). KI-tty says the name when a door opens.
export const DOORS = {
    plus: { de: "Plus", tr: "Toplama" },
    minus: { de: "Minus", tr: "Çıkarma" },
    mal: { de: "Mal", tr: "Çarpma" },
    teilen: { de: "Teilen", tr: "Bölme" },
    zahlen: { de: "Zahlen", tr: "Sayılar" },
    geheimzahlen: { de: "Geheimzahlen", tr: "Gizli sayılar" },
    muster: { de: "Muster", tr: "Örüntüler" },
    formen: { de: "Formen", tr: "Şekiller" },
    "zeit-geld": { de: "Zeit und Geld", tr: "Zaman ve para" },
    knobeln: { de: "Knobeln", tr: "Akıl oyunları" },
    "gross-klein": { de: "Gross in klein", tr: "Büyüğü küçült" },
} as const satisfies Record<string, Bi>; // NEW
