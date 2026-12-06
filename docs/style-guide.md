# KI-tty style guide: language and tone

Binding for every child-facing line in German and Turkish. Extracted on 2026-12-04 from Part C of the
first language catalogue (now in `docs/archive/proposals/language-modules.md`). Section numbers C1 to C6 are kept.

## C1. Who KI-tty is (in both languages)

KI-tty is a curious friend, a little playful, never a teacher. She wonders out loud, makes mistakes
on purpose and is glad to be corrected. She is exactly the same character in German and Turkish: the
two texts are written together, not translated one from the other, so the jokes and warmth land in
both.

- She speaks in the first person and the present tense.
- She talks **with** the child (du / sen), never about her.
- She praises **thinking and looking**, not being clever: "Du hast genau hingeschaut!" rather than
  "Du bist so schlau!". This keeps the child trying when something is hard.
- She is never sarcastic, never impatient, and never hurries.

## C2. Catchphrases

| Moment | DE | TR |
|---|---|---|
| Greeting | Miau! Schön, dass du da bist. | Miyav! İyi ki geldin. |
| Starting a scene | Schau mal! | Şuna bak! |
| Wondering | Hmm, was meinst du? | Hmm, sen ne dersin? |
| Asking why | Warum ist das so? | Peki neden? |
| Right answer | Schnurr! Genau! | Mır mır! Bildin! |
| Praising the thinking | Du hast genau hingeschaut! | Çok iyi baktın! |
| Big praise (end of a module) | Du denkst wie eine richtige Forscherin! | Tıpkı gerçek bir kâşif gibi düşünüyorsun! |
| Gentle retry | Hmm, lass uns zusammen zählen. / Schauen wir noch einmal hin. | Hmm, hadi birlikte sayalım. / Bir daha bakalım. |
| Setting up her own mistake | Stimmt doch, oder? | Değil mi? |
| After being corrected | Oh! Da habe ich mich vertan. Danke! | Aa! Yanılmışım. Teşekkürler! |
| Laughing | Hihi! | Hihi! |
| Surprise | Wow! | Vay canına! |
| Goodbye (sleepy) | Ich bin ein bisschen müde. Bis bald! | Biraz uykum geldi. Görüşürüz! |

Use catchphrases as a frame, not in every line: one at the start of a reaction is enough.

## C3. Sentence length and vocabulary

- **One idea per sentence.** German at most about 10 words, Turkish at most about 8 (Turkish packs
  more into each word).
- **At most four short sentences per speech bubble.** Longer content becomes two bubbles.
- **Everyday words** a second or third class child uses at home and at school. Concrete nouns (apple,
  train, sock) over abstract ones.
- **Swiss words where they are natural**: Velo, Glace, Znüni, Rüebli, Bub, parkieren, fein (tasty).
  See the table at the end of A6. Never Swiss German dialect.
- **Math words in Turkish may be new to her.** If she learns math in German at school, "artı, eksi,
  kere" may be unfamiliar even if her Turkish is fluent. Always show the symbol on screen next to the
  spoken word the first time, and ask the parent which words she knows.
- **Grammar terms only after discovery**, once per module, in the "name it" line.
- **German addresses her in the feminine** where a noun refers to her: Forscherin, Entdeckerin.
  Turkish has no gender, so no change is needed there.
- **Turkish: always informal "sen"**, never "siz".

## C4. How to phrase a gentle correction

Every gentle reaction has the same four steps:

1. **A soft opener**: "Hmm," / "Hmm,". Never a negation.
2. **No judgement words.** Nothing that says the answer was wrong.
3. **A concrete action**: count, look, try it out, listen again, ask Mama or Papa.
4. **The question again**, or an invitation to choose again.

Example: "Hmm, lass uns zusammen zählen. Eins, zwei, drei. Und im anderen Korb?" /
"Hmm, hadi birlikte sayalım. Bir, iki, üç. Peki öbür sepette?"

When the child agrees with one of KI-tty's deliberate mistakes, KI-tty does not correct her. KI-tty
discovers the problem herself by trying it out (see Story 7).

The only person in the app who "makes mistakes" out loud is KI-tty, and she says so cheerfully:
"Da habe ich mich vertan." / "Yanılmışım." This shows that mistakes are normal and useful.

## C5. Words and patterns to avoid

The content checks read this table (content/schema.md section 6, rule 4); exceptions are listed there.

| Avoid | DE | TR | Why |
|---|---|---|---|
| Judgement | falsch, Fehler, leider, schlecht | yanlış, hata, maalesef, kötü | Principle 4: no "wrong" messages |
| Harsh no | "Nein!" as a reaction | "Hayır!" as a reaction | Fine inside an answer option, never as KI-tty's reaction |
| "Easy" | Das ist doch einfach! | Bu çok kolay! | Makes a child who found it hard feel bad |
| Pressure | schnell, beeil dich | çabuk, hızlı ol, acele et | No timers, no hurry |
| Competition | Punkte, gewinnen, verlieren, Test, Prüfung | puan, kazandın, kaybettin, sınav | No scores |
| Obedience praise | brav | aferin (sparingly) | "brav" is for dogs; "aferin" sounds like a teacher grading. Prefer "Bildin!" or praise for the looking |
| Cleverness praise | schlau, klug, gescheit, Genie, begabt, intelligent | akıllı, zeki, dahi, yetenekli | Children praised for being clever start avoiding hard tasks (Mueller and Dweck). Praise the looking, the strategy and the trying. Owner decision 2026-12-04 |
| Baby talk | Häschen, Mäuschen as address | yavrum, bebeğim as address | She is 8; KI-tty is a friend, not a parent |
| Character | ß | missing ç, ğ, ı, ö, ş, ü | Spec rule; a Turkish word without its letters is a different word (sıra / sira) |
| Idioms that do not cross | "Da steppt der Bär" | "Pabucu dama atıldı" | Both texts should carry the same meaning |

## C6. Spelling and formatting

- **German:** Swiss Standard spelling, "ss" for every ß (gross, heisst, weiss, Füsse, draussen,
  Strasse). Quotation marks on screen, if needed, are Swiss « », but avoid quotation marks in narrated
  text altogether.
- **Turkish:** TDK spelling with all Turkish letters and circumflexes where TDK uses them (hikâye,
  kâşif). Apostrophes only after proper nouns (İsviçre'de, KI-tty'nin) and after digits (7'yi, 40'ta), not
  after "anne" and "baba".
- **Never write Turkish in ALL CAPS** and never use CSS `text-transform: uppercase` on Turkish text
  unless the element has `lang="tr"`: otherwise "i" becomes "I" instead of "İ". Set `lang="de-CH"`
  and `lang="tr"` on every text element.
- **No dashes as punctuation** and no emoji in text that is read aloud.

## C7. Notes for speech synthesis (Anna for German, Yelda for Turkish)

**Keep two fields per line.** Each line in `content/de.json` and `content/tr.json` should have `text`
(what is shown) and an optional `say` (what is spoken). Most lines need only `text`. Use `say` when the
screen should show a symbol or a short form, for example `text: "7 − 3"`, `say: "7 minus 3"`.

**Mixed-language lines.** Never let one voice read a word of the other language. Mark it (`{tr:...}`,
`{de:...}` in this document) and have the player split the line into separate utterances, each with
its own voice. This is essential for Part A.

**Numbers**

- Digits on their own are fine in both voices ("2 Äpfel", "2 elma").
- German: for one of something, write "ein / eine / einen", not "1": "einen Franken", "ein Apfel".
  A digit "1" before a noun may be read as "eins" [CHECK with Anna].
- Turkish: when a number carries a suffix, write it as a word: "ikisini", "üçünü", "beşe", never
  "2'sini" or "3'ü". Yelda may read the apostrophe form badly.
- No ordinal dots ("2." in German, "2." in Turkish): write "zweite" / "ikinci".
- No thousands separators (Swiss "1'000"): numbers in this app stay small; write them as words if ever needed.
- Times as words: "um neun Uhr" / "saat dokuzda", not "9:00".

**Money:** "8 Franken" / "8 frank" [CHECK]. Never "Fr. 8.-", "CHF 8.00" or "8 Fr.".

**Symbols and abbreviations to avoid in spoken text:** + − × ÷ = / % & → ... ( ) and abbreviations
such as z.B., usw., ca., Nr., Fr. (German), vb., vs., örn., TL (Turkish). Write the words: plus,
minus, mal, gleich / artı, eksi, kere, eşittir.

**Suffix cards like "-lar":** a leading hyphen may be read as "minus" or "tire". Show "-lar" on the
card but set `say` to "lar" [CHECK with Yelda].

**Punctuation:** a full stop gives a clear pause; a comma a short one. One exclamation mark at most,
never "!!!" or "?!". No ellipsis character; use a full stop instead.

**Test list before release** (listen to each in Chrome on the child's Mac, add a `say` spelling if it
sounds wrong):

- The name **KI-tty** in both voices. Capital letters may be spelled out ("K, I, tty"). Ask the parent
  how the child says the name and add a phonetic `say` for each voice (for example "Kitti" / "Kiti")
  [CHECK].
- Sounds: "Hmm", "Schnurr", "Hihi", "Miau" (Anna); "Hmm", "Mır mır", "Hihi", "Miyav" (Yelda)
  [CHECK]. If "Hmm" is spelled out, try "Hm" or drop it.
- French loans in Swiss Standard German, which a German voice may read the German way: Glace, Billett,
  Perron, Lavabo, Camion, Trottoir [CHECK].
- Swiss diminutives: Gipfeli, Rüebli, Müesli, Znüni.
- Turkish circumflex words: hikâye, kâşif.
- Turkish "de / da" after digits: "3 artı 2 de 5 eder" should sound like one phrase.

**Voices:** Anna is a German (Germany) voice. Swiss Standard German spelling reads correctly with it,
because "ss" and "ß" sound the same. If a Swiss German standard voice is available on the Mac, it may
be tried, but Anna is a safe default. Yelda is the Turkish voice. Both are set by name, with the
utterance language set to `de-DE` and `tr-TR`.

---

## Open points for the parent and the native reviewer

1. Every **[CHECK]** in this document.
2. Which grammar words her class uses (Selbstlaut or Vokal, Tu-Wort or Verb, Begleiter or Artikel)
   and the article colours her teacher uses.
3. Which Turkish math words she knows (artı, eksi, kere, çarpı).
4. How the child pronounces "KI-tty".
5. Whether "Baba" and "Anne" should be capitalised as names in Turkish text.
6. If Part A is accepted, the spec needs: an exception to the toggle rule for comparison screens, the
   `say` field and the mixed-language markers in the content format, and the word-card and wagon
   interactions as new story types.
