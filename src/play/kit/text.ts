// The kit's own lines. Lines without a mark come from prototype/src/text.ts, which took them from the
// reviewed module text; lines marked NEW are drafts that no native speaker has reviewed yet (ADR-0015).
import type { Bi } from "./types.ts";

export const KIT = {
  greeting: { de: "Miau! Schön, dass du da bist.", tr: "Miyav! İyi ki geldin." },
  homeAsk: { de: "Was wollen wir heute herausfinden? Such dir eine Geschichte aus.", tr: "Bugün neyi keşfedelim? Bir hikâye seç." }, // NEW
  doorsAsk: { de: "Welche Tür machen wir auf?", tr: "Hangi kapıyı açalım?" }, // NEW
  // U01: said in place of doorsAsk when Home offers the story she left.
  resumeAsk: { de: "Möchtest du weitermachen, wo du warst? Oder such dir eine Tür aus.", tr: "Kaldığın yerden devam etmek ister misin? Ya da bir kapı seç." }, // NEW
  // The names on the doors of the home screen (categories.tsx). KI-tty says the name when a door opens. NEW
  doorPlus: { de: "Plus", tr: "Toplama" },
  doorMinus: { de: "Minus", tr: "Çıkarma" },
  doorMal: { de: "Mal", tr: "Çarpma" },
  doorTeilen: { de: "Teilen", tr: "Bölme" },
  doorZahlen: { de: "Zahlen", tr: "Sayılar" },
  doorGeheimzahlen: { de: "Geheimzahlen", tr: "Gizli sayılar" },
  doorMuster: { de: "Muster", tr: "Örüntüler" },
  doorFormen: { de: "Formen", tr: "Şekiller" },
  doorZeitGeld: { de: "Zeit und Geld", tr: "Zaman ve para" },
  doorMessen: { de: "Messen", tr: "Ölçme" }, // NEW
  doorKnobeln: { de: "Knobeln", tr: "Akıl oyunları" },
  doorGrossKlein: { de: "Gross in klein", tr: "Büyüğü küçült" },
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
  // Button labels for a check and for the end of a part (D13). NEW
  check: { de: "Prüfen", tr: "Kontrol et" }, // NEW
  done: { de: "Fertig", tr: "Bitti" }, // NEW
  // The one verdict pair for every claim KI-tty makes (D6), the words kitchen-scale and balance use, recorded once.
  yes: { de: "Ja, das stimmt", tr: "Evet, doğru" }, // NEW
  no: { de: "Nein, es ist anders", tr: "Hayır, farklı" }, // NEW neg-ok: answer to KI-tty's claim
  // Labels in a hundred board cell's name (hundred-board.tsx), never said on their own.
  cellRinged: { de: "im Kreis", tr: "halkada" }, // NEW
  cellClosed: { de: "noch zu", tr: "sonra" }, // NEW
} as const satisfies Record<string, Bi>;
