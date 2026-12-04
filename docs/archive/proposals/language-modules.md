> **Archived 2026-12-04.** Superseded by [SPEC.md v0.4](../../SPEC.md) and the [catalogue](../../catalogue.md). Where this file disagrees with them (names, family, rules, scope), they win. Kept as source material and history.

# KI-tty: Language proposal

Status: **proposal, for review by the parent and a native speaker of each language**
Date: 2026-12-03
Relates to: `docs/SPEC.md` v0.2 (not changed by this proposal)

This proposal has three parts:

- **Part A:** six language modules in which the child finds patterns by comparing German and Turkish.
- **Part B:** the complete child-facing text for Module 1, "Spielt die Reihenfolge eine Rolle?" / "Sıra önemli mi?", in Swiss Standard German and Turkish.
- **Part C:** a language and tone guide for all future content.

Phrases a native speaker should confirm are marked **[CHECK]**.

---

## How to read the text in this document

| Notation | Meaning |
|---|---|
| **(correct)** | The answer option KI-tty treats as right. The others are not marked "wrong" on screen. |
| `{tr:kediler}` | A Turkish word inside a German line. The player reads it as a separate utterance **with the Turkish voice** (Yelda). |
| `{de:Äpfel}` | A German word inside a Turkish line. Read with the German voice (Anna). |
| DE / TR | German line / Turkish line. |

The `{tr:}` / `{de:}` markers matter: a German voice reading "kediler" or a Turkish voice reading "Äpfel"
sounds wrong, and in a module about how the two languages sound, that would teach the wrong thing.
See Part C, section C7.

---

# Part A: Language modules that teach thinking through two languages

## A0. How language modules fit the app

**The same thinking move as Module 1.** Module 1 asks "same or different?" about two orders. The
language modules ask the same question about **two languages**: German on the left, Turkish on the
right, side by side, as the spec already lays out for the two versions of a story. The child compares,
decides, and says why. The story flow from the spec (Scene, Do, Compare, Decide, Why, React) stays the
same.

**One exception to the language toggle.** In these modules both languages are on screen at once,
because comparing them is the point. The toggle still decides the language **KI-tty speaks and asks
in**. The word cards being compared always appear in both languages, and each card is read in its own
voice. This is a small change to the spec's "toggle on every screen" rule and should be noted there if
these modules are accepted.

**Discover first, name later.** No grammar term appears until the child has found the pattern. Each
module ends with one "name it" line (for example "Das nennt man Mehrzahl." / "Buna çoğul denir.").

**One analogy per module**, reused in every scenario, so the child has a picture to think with:

| # | Module (DE / TR) | Topic | Analogy |
|---|---|---|---|
| A1 | Eins und viele / Bir ve çok | Plurals, Turkish vowel harmony | The Turkish tail is a chameleon that changes colour to match the word |
| A2 | Wörter-Lego / Kelime Legosu | Compound words | Lego bricks; the last brick is the boss |
| A3 | Der Wort-Zug / Kelime treni | Turkish suffix chains versus German small words | A locomotive pulling wagons |
| A4 | Wo parkiert das Tu-Wort? / Hareket kelimesi nereye park eder? | Word order, position of the verb | A parking spot; the German sentence as a sandwich |
| A5 | Hüte für Wörter / Kelimelerin şapkası | der/die/das versus no articles | Hats that German words wear |
| A6 | Wörter auf Reisen / Yolculuğa çıkan kelimeler | Borrowed words, false friends, Swiss words | Words with suitcases; words in disguise |

**Suggested order:** A1, A2, A3, A5, A4, A6. A1 introduces the chameleon tail that A3 reuses. A2 and
A3 together show the two ways the languages build long words (A3.6 compares them). A4 is the most
abstract and benefits from A3's "the ending says who" idea. A6 is light and works as a reward module,
or at any point in between.

**Count:** 6 modules, 36 scenarios, 9 of them "KI-tty is wrong" scenarios (at least one per module).

**A note on her Turkish.** For a heritage speaker, the Turkish forms usually live in the ear, not in
rules. Most scenarios rely on that: she hears both versions and knows which sounds like Mama and Papa
(in Turkish: Anne and Baba). The app turns that ear knowledge into a pattern she can see and explain.
Several gentle hints therefore send her to the family ("Which one sounds like the way Anne and Baba
talk?"), which also brings the heritage language into the conversation at home.

---

## A1. Eins und viele / Bir ve çok (plurals)

**Big idea**

- DE: "Wenn es viele sind, verändert sich das Wort: Türkisch hängt ein Schwänzchen an, Deutsch hat viele verschiedene Tricks."
- TR: "Bir şey çoğalınca kelime de değişir: Türkçe kelimeye bir kuyruk takar, Almancanın ise bir sürü farklı numarası var."
- (EN: When there are many, the word changes: Turkish adds a tail, German has lots of different tricks.)

**Name it (after the last scenario):** DE "Das nennt man Mehrzahl." / TR "Buna çoğul denir."
For the parent: the -ler/-lar rule is what Turkish schools later call *büyük ünlü uyumu* (vowel harmony).
The child does not need the term.

### A1.1 One apple, many apples

**Screen:** One apple on a plate. The child clicks "more" to add apples. Under the plate: German card
"Apfel" turning into "Äpfel", Turkish card "elma" turning into "elmalar". The Turkish tail "lar" slides
in as a separate coloured piece. Repeat with Katze/kedi and Haus/ev.

| | DE | TR |
|---|---|---|
| Question | Schau auf das türkische Wort. Was passiert, wenn es viele sind? | Türkçe kelimeye bak. Çoğalınca ne oluyor? |
| Option a **(correct)** | Hinten kommt ein Stück dazu. | Sonuna bir parça ekleniyor. |
| Option b | Vorne kommt ein Stück dazu. | Başına bir parça ekleniyor. |
| Option c | Es bleibt gleich. | Hiç değişmiyor. |
| KI-tty (right) | Schnurr! Genau! Das türkische Wort bekommt hinten ein Schwänzchen: {tr:elma, elmalar}. | Mır mır! Bildin! Türkçe kelimenin sonuna bir kuyruk geliyor: elma, elmalar. |
| KI-tty (gentle) | Hmm, schau auf das Ende des Wortes. Siehst du das neue Stück? | Hmm, kelimenin sonuna bak. Yeni parçayı görüyor musun? |

### A1.2 Two tails: -ler and -lar

**Screen:** Two baskets labelled "ler" and "lar". Eight picture cards: ev (house), kedi (cat), göz (eye),
gül (rose), elma (apple), kız (girl), top (ball), kuş (bird). The child tries a tail on each word and
Yelda reads the result. A tail that does not fit wobbles and slides off; there is no error mark. When
all eight are sorted, the last vowel of each word lights up: a, ı, o, u in one colour; e, i, ö, ü in
another. The letters are shown as tiles and read by Yelda, never by Anna.

| | DE | TR |
|---|---|---|
| Question | Welche Wörter bekommen {tr:lar}? Was haben sie gemeinsam? | Hangi kelimelere -lar geliyor? Ortak noktaları ne? |
| Option a **(correct)** | Ihr letzter Selbstlaut [CHECK] ist einer von diesen: {tr:a, ı, o, u}. | Son sesli harfleri [CHECK] a, ı, o ya da u. |
| Option b | Es sind lange Wörter. | Hepsi uzun kelimeler. |
| Option c | Es sind Tiere. | Hepsi hayvan. |
| KI-tty (right) | Schnurr! Du hast es entdeckt! Das Schwänzchen hört auf den letzten Selbstlaut. Wie ein Chamäleon passt es sich an. | Mır mır! Keşfettin! Kuyruk, kelimenin son sesli harfini dinliyor. Bukalemun gibi ona uyuyor. |
| KI-tty (gentle) | Hmm, sag das Wort ganz langsam. Welcher Laut kommt zuletzt? | Hmm, kelimeyi yavaşça söyle. En son hangi sesli harf geliyor? |

[CHECK] Which word her class uses: German "Selbstlaut" or "Vokal"; Turkish "sesli harf" (everyday) or
"ünlü" (school term).

### A1.3 KI-tty is wrong: "kedilar"

**Screen:** KI-tty shows a picture of many cats and proudly snaps "kedi" and "lar" together.

| | DE | TR |
|---|---|---|
| KI-tty | Schau, viele Katzen! Auf Türkisch heisst das {tr:kedilar}. Stimmt doch, oder? | Bak, bir sürü kedi! Türkçede buna kedilar denir. Değil mi? |
| Question | Welches Schwänzchen passt zu {tr:kedi}? | Kedi kelimesine hangi kuyruk uyar? |
| Options | {tr:kediler} **(correct)** / {tr:kedilar} | kediler **(correct)** / kedilar |
| Why a **(correct)** | Der letzte Selbstlaut ist ein {tr:i}. Darum passt {tr:ler}. | Son sesli harf i. O yüzden -ler uyar. |
| Why b | Katzen sind klein. Darum passt {tr:ler}. | Kediler küçük. O yüzden -ler uyar. |
| KI-tty (right) | Oh! Da habe ich mich vertan. {tr:kedi} endet mit {tr:i}, also {tr:kediler}. Danke! {tr:kedilar} ist wie ein roter und ein grüner Socken: Das passt nicht zusammen. | Aa! Yanılmışım. Kedi i ile bitiyor, yani kediler. Teşekkürler! Kedilar demek, teki kırmızı teki yeşil çorap giymek gibi: birbirine uymuyor. |
| KI-tty (gentle) | Hmm, sag beide laut. Welches klingt wie das Türkisch von Mama und Papa? | Hmm, ikisini de yüksek sesle söyle. Hangisi annenle babanın konuştuğu gibi? |

### A1.4 German has many tricks

**Screen:** Six German pairs: Löffel/Löffel, Apfel/Äpfel, Hund/Hunde, Kind/Kinder, Katze/Katzen,
Auto/Autos. The child sorts them into "trick" boxes: nothing changes; dots on top; -e; -er; -n; -s.
The Turkish side sorts the same six words into just two boxes: kaşık/kaşıklar, elma/elmalar,
köpek/köpekler, çocuk/çocuklar, kedi/kediler, araba/arabalar.

| | DE | TR |
|---|---|---|
| Question | Welche Sprache hat mehr Tricks für viele? | Hangi dilin çokluk için daha fazla numarası var? |
| Options | Deutsch **(correct)** / Türkisch / Beide gleich viele | Almanca **(correct)** / Türkçe / İkisi eşit |
| Why a **(correct)** | Türkisch hat nur zwei Schwänzchen. Deutsch hat viele Arten. | Türkçenin sadece iki kuyruğu var. Almancanın bir sürü yolu var. |
| Why b | Deutsche Wörter sind länger. | Almanca kelimeler daha uzun. |
| KI-tty (right) | Schnurr! Genau! Deutsch ist wie ein Zauberer mit vielen Tricks. Und manchmal ändert sich gar nichts: der Löffel, die Löffel! | Mır mır! Bildin! Almanca, bir sürü numarası olan bir sihirbaz gibi. Bazen de hiçbir şey değişmiyor: {de:der Löffel, die Löffel}! |
| KI-tty (gentle) | Hmm, zähl die Kisten. Wie viele braucht Deutsch? Wie viele Türkisch? | Hmm, kutuları say. Almanca kaç kutu kullanıyor? Türkçe kaç? |

For the parent: German plurals have no single reliable rule, which is why German teachers ask children
to learn each noun with its article and plural. A5.6 picks this up.

### A1.5 KI-tty is wrong: "3 elmalar"

**Screen:** The child puts 3 apples on the plate. The German card shows "3 Äpfel". The Turkish card
stays "3 elma". KI-tty "repairs" it to "3 elmalar".

| | DE | TR |
|---|---|---|
| KI-tty | Da fehlt doch das Schwänzchen! Es sind 3 Äpfel, also {tr:üç elmalar}. | Burada kuyruk eksik! Üç tane elma var, yani üç elmalar. |
| Question | Was sagt man auf Türkisch? | Türkçede nasıl söylenir? |
| Options | {tr:üç elma} **(correct)** / {tr:üç elmalar} | üç elma **(correct)** / üç elmalar |
| Why a **(correct)** | Die Zahl sagt schon, dass es viele sind. | Sayı zaten çok olduğunu söylüyor. |
| Why b | Drei ist eine kleine Zahl. | Üç küçük bir sayı. |
| KI-tty (right) | Oh, du hast recht! Die Drei sagt schon: viele. Türkisch sagt es nicht zweimal. Deutsch sagt es zweimal: drei und Äpfel. | Aa, haklısın! Üç sayısı zaten çok diyor. Türkçe bunu iki kere söylemiyor. Almanca ise iki kere söylüyor: {de:drei Äpfel}. |
| KI-tty (gentle) | Hmm, frag Mama oder Papa: Was sagen sie auf Türkisch? | Hmm, annene ya da babana sor: Üç elma mı derler, üç elmalar mı? |

This is a strong thinking scenario: one language marks "many" twice, the other once, and both are
perfectly clear. It also prepares the number templates of Module 1, Story 10.

### A1.6 Fantasy animals

**Screen:** KI-tty draws two made-up animals, a "momo" and a "kiki". The child gives each the tail it
needs. Because the words are new, she can only succeed by using the pattern, not memory.

| | DE | TR |
|---|---|---|
| KI-tty | Ich habe zwei Fantasie-Tiere erfunden: das {tr:momo} und das {tr:kiki}. Wie heissen viele davon auf Türkisch? | İki hayali hayvan uydurdum: momo ve kiki. Çok olunca ne denir? |
| Options | {tr:momolar} **(correct)** / {tr:momoler}; {tr:kikiler} **(correct)** / {tr:kikilar} | momolar **(correct)** / momoler; kikiler **(correct)** / kikilar |
| Why a **(correct)** | Ich höre auf den letzten Selbstlaut: Bei {tr:o} kommt {tr:lar}, bei {tr:i} kommt {tr:ler}. | Son sesli harfe bakıyorum: o için -lar, i için -ler. |
| Why b | Tiere bekommen immer {tr:lar}. | Hayvanlara hep -lar gelir. |
| KI-tty (right) | Schnurr! Diese Wörter hast du noch nie gehört, und trotzdem weisst du es. Das heisst: Du hast eine Regel entdeckt! | Mır mır! Bu kelimeleri hiç duymadın, ama yine de biliyorsun. Demek ki bir kural keşfettin! |
| KI-tty (gentle) | Hmm, weisst du noch? Bei {tr:kedi} war es {tr:kediler}. Und {tr:kiki}? | Hmm, hatırlıyor musun? Kedi, kediler oluyordu. Peki kiki? |

---

## A2. Wörter-Lego / Kelime Legosu (compound words)

**Big idea**

- DE: "Aus zwei Wörtern baust du ein neues Wort, und das letzte Wort sagt, was es ist."
- TR: "İki kelimeden yeni bir kelime kurabilirsin; son kelime onun ne olduğunu söyler."
- (EN: From two words you build a new one, and the last word says what it is.)

This is a pattern the two languages **share**: in both, the last part is the head. The child finds a
rule that works across languages, which is exactly the kind of transfer the parent asked for.

**Name it:** DE "Das nennt man ein zusammengesetztes Nomen." / TR "Buna birleşik kelime denir." [CHECK]
(Turkish schools call "elma ağacı" an *isim tamlaması*; which term suits a child in Switzerland is a
reviewer's call.)

### A2.1 Apple tree

**Screen:** Two bricks "Apfel" and "Baum" snap together into "Apfelbaum", with no gap. Two bricks
"elma" and "ağaç" snap into "elma ağacı": the gap stays, the second brick grows a small tail, and the
ç turns into c (animated, not explained).

| | DE | TR |
|---|---|---|
| Question | Wie baut jede Sprache den Baum? | Her dil ağacı nasıl kuruyor? |
| Option a **(correct)** | Deutsch klebt die Wörter zusammen. Türkisch lässt eine Lücke und hängt ein Schwänzchen an. | Almanca kelimeleri birbirine yapıştırıyor. Türkçe arada boşluk bırakıyor ve sona bir kuyruk takıyor. |
| Option b | Beide kleben die Wörter zusammen. | İkisi de kelimeleri yapıştırıyor. |
| Option c | Türkisch dreht die Wörter um. | Türkçe kelimelerin yerini değiştiriyor. |
| KI-tty (right) | Schnurr! Genau hingeschaut! Auf Deutsch ist es ein Wort. Auf Türkisch sind es zwei Wörter mit einem Schwänzchen. | Mır mır! Çok iyi baktın! Almancada tek kelime. Türkçede ise kuyruklu iki kelime. |
| KI-tty (gentle) | Hmm, such die Lücken. Wo ist Platz zwischen den Wörtern? | Hmm, boşlukları bul. Kelimelerin arasında nerede boşluk var? |

For the parent: ağaç becomes ağacı because ç softens to c before a vowel. Not taught here.

### A2.2 The boss brick: Hundehaus or Haushund?

**Screen:** Two pictures: a little house for a dog; a dog sitting on a sofa in a flat. Bricks "Hund"
and "Haus". The child builds both orders and drags each word to its picture. Turkish side:
"köpek kulübesi" and "ev köpeği".

| | DE | TR |
|---|---|---|
| Question | Ist ein Hundehaus ein Hund oder ein Haus? | Köpek kulübesi bir köpek mi, yoksa bir kulübe mi? |
| Options | ein Haus **(correct)** / ein Hund | bir kulübe **(correct)** / bir köpek |
| Why a **(correct)** | Das letzte Wort sagt, was es ist. | Son kelime onun ne olduğunu söylüyor. |
| Why b | Das erste Wort ist das wichtigste. | İlk kelime en önemlisi. |
| Why c | Das grössere Ding ist der Chef. | Büyük olan şey patrondur. |
| KI-tty (right) | Schnurr! Der letzte Stein ist der Chef! Ein Hundehaus ist ein Haus. Ein Haushund ist ein Hund. Und auf Türkisch ist es genauso! | Mır mır! Son taş patron! Köpek kulübesi bir kulübedir. Ev köpeği bir köpektir. Almancada da aynısı! |
| KI-tty (gentle) | Hmm, wo kann der Hund schlafen? Im Hundehaus oder im Haushund? | Hmm, köpek nerede uyur? Köpek kulübesinde mi, ev köpeğinde mi? |

### A2.3 KI-tty is wrong: the "Bürstenzahn"

**Screen:** Morning, in the bathroom. KI-tty holds up a toothbrush.

| | DE | TR |
|---|---|---|
| KI-tty | Am Morgen putze ich meine Zähne mit dem Bürstenzahn! | Sabahları dişlerimi fırça dişiyle fırçalıyorum! |
| Question | Wie heisst das Ding? | Bu şeyin adı ne? |
| Options | Zahnbürste **(correct)** / Bürstenzahn | diş fırçası **(correct)** / fırça dişi |
| Why a **(correct)** | Es ist eine Bürste. Darum kommt das Wort Bürste an den Schluss. | Bu bir fırça. O yüzden fırça kelimesi sona gelir. |
| Why b | Zähne sind wichtiger als Bürsten. | Dişler fırçadan daha önemli. |
| KI-tty (right) | Hihi! Ein Bürstenzahn wäre ein Zahn, der aussieht wie eine Bürste. So einen hat nur ein Monster! Danke, Zahnbürste ist besser. | Hihi! Fırça dişi, fırçaya benzeyen bir diş olurdu. Öyle bir diş sadece canavarlarda olur! Teşekkürler, diş fırçası daha iyi. |
| KI-tty (gentle) | Hmm, ist das Ding ein Zahn oder eine Bürste? | Hmm, bu şey bir diş mi, yoksa bir fırça mı? |

### A2.4 Same bricks, other order: Blumentopf and Topfblume

**Screen:** The child builds both words. Pictures: an empty flower pot; a flower growing in a pot.
Turkish side: "çiçek saksısı" and "saksı çiçeği". Both are real words in both languages.

| | DE | TR |
|---|---|---|
| Question | Blumentopf und Topfblume: gleich oder anders? | Çiçek saksısı ve saksı çiçeği: aynı mı, farklı mı? |
| Options | gleich / anders **(correct)** | aynı / farklı **(correct)** |
| Why a **(correct)** | Einmal ist es ein Topf, einmal eine Blume. Der letzte Stein ist der Chef. | Biri saksı, biri çiçek. Son taş patron. |
| Why b | Es sind die gleichen Steine, also ist es das Gleiche. | Taşlar aynı, o yüzden aynı şey. |
| KI-tty (right) | Schnurr! Gleiche Steine, andere Reihenfolge, anderes Ding! Hier spielt die Reihenfolge eine Rolle, wie bei Socken und Schuhen. | Mır mır! Taşlar aynı, sıra farklı, şey de farklı! Burada sıra önemli, tıpkı çorap ve ayakkabı gibi. |
| KI-tty (gentle) | Hmm, in welches Ding kann man Erde füllen? | Hmm, hangisine toprak koyabilirsin? |

This scenario links back to Module 1: the child meets "order matters" again, now inside a word.

### A2.5 Turkish tells a little story: kardan adam

**Screen:** A snowman. German bricks "Schnee" and "Mann". Turkish pieces "kar", "dan", "adam". Hovering
a Turkish piece shows a German helper word: kar = Schnee, dan = aus, adam = Mann. Second example:
Schokoladenkuchen / çikolatalı pasta (çikolata + lı = mit Schokolade).

| | DE | TR |
|---|---|---|
| Question | Was sagt Türkisch Stück für Stück? | Kardan adam, parça parça ne anlatıyor? |
| Option a **(correct)** | Ein Mann aus Schnee. | Kardan yapılmış bir adam. |
| Option b | Schnee aus einem Mann. | Adamdan yapılmış kar. |
| Option c | Ein Mann und Schnee. | Bir adam ve kar. |
| KI-tty (right) | Schnurr! Türkisch erzählt eine kleine Geschichte: ein Mann aus Schnee. Deutsch klebt Schnee und Mann zusammen. Und in beiden Sprachen ist der Mann der Chef! | Mır mır! Türkçe küçük bir hikâye anlatıyor: kardan yapılmış bir adam. Almanca ise karla adamı yapıştırıyor. İki dilde de patron adam! |
| KI-tty (gentle) | Hmm, schau auf das kleine Stück {tr:dan}. Es bedeutet: aus. | Hmm, -dan parçasına bak. Neyden yapıldığını söylüyor. |

### A2.6 Invent your own words (and find the glue)

**Screen:** A brick palette: Katze, Schuh, Mond, Kuchen, Haus, Schule, Tasche / kedi, ayakkabı, ay,
pasta, ev, okul, çanta. The child builds freely. For each new word KI-tty offers two pictures to choose
what it means. Glue letters are highlighted: Katze-**n**-schuh in German, ayakkabı-**s**-ı in Turkish,
okul çanta-**s**-ı. Both languages sometimes need a little glue.

| | DE | TR |
|---|---|---|
| Question | Was ist ein Katzenschuh? | Kedi ayakkabısı ne demek? |
| Option a **(correct)** | Ein Schuh für eine Katze. | Kedi için bir ayakkabı. |
| Option b | Eine Katze für einen Schuh. | Ayakkabı için bir kedi. |
| KI-tty (right) | Schnurr! Dieses Wort gibt es vielleicht noch gar nicht. Aber alle verstehen es sofort! So erfinden Menschen neue Wörter. Hast du den kleinen Kleber gesehen? Das n in Katzenschuh. | Mır mır! Bu kelime belki daha hiç yok. Ama herkes hemen anlıyor! İnsanlar yeni kelimeleri böyle uyduruyor. Küçük yapıştırıcıyı gördün mü? Ayakkabısı kelimesindeki s harfi. |
| KI-tty (gentle) | Hmm, welcher Stein ist der Chef? Der letzte! | Hmm, hangi taş patron? Sonuncusu! |

---

## A3. Der Wort-Zug / Kelime treni (Turkish suffix chains)

**Big idea**

- DE: "Türkisch hängt kleine Wagen hinten an ein Wort wie an eine Lokomotive, Deutsch stellt kleine Wörter davor."
- TR: "Türkçe, lokomotife vagon takar gibi kelimenin arkasına küçük ekler takar; Almanca ise kelimenin önüne küçük kelimeler koyar."
- (EN: Turkish hooks little wagons onto the back of a word like a train; German puts little words in front.)

**Name it:** DE "Diese kleinen Wagen heissen Endungen." / TR "Bu küçük vagonlara ek denir."
Builds on A1 (the chameleon tail).

### A3.1 My house, in my house

**Screen:** A locomotive "ev" and two wagons, "im" and "de". KI-tty walks: to a house, to *her* house,
into her house. On the German side the child places small word cards "mein" and "in" in front of
"Haus". Gaps between words are drawn clearly.

| | DE | TR |
|---|---|---|
| Question | Zähl die Wörter. Wie viele braucht jede Sprache für: in meinem Haus? | Kelimeleri say. Evimde demek için her dil kaç kelime kullanıyor? |
| Option a **(correct)** | Türkisch: ein Wort. Deutsch: drei Wörter. | Türkçe: bir kelime. Almanca: üç kelime. |
| Option b | Beide: drei Wörter. | İkisi de: üç kelime. |
| Option c | Türkisch: drei Wörter. Deutsch: ein Wort. | Türkçe: üç kelime. Almanca: bir kelime. |
| Why a **(correct)** | Türkisch hängt die kleinen Teile hinten an. Deutsch schreibt sie als eigene Wörter davor. | Türkçe küçük parçaları sona takıyor. Almanca onları ayrı kelimeler olarak öne yazıyor. |
| Why b | Türkische Wörter sind kürzer. | Türkçe kelimeler daha kısa. |
| KI-tty (right) | Schnurr! Genau! Ein türkisches Wort kann ein ganzer Zug sein: {tr:ev, evim, evimde}. | Mır mır! Bildin! Bir Türkçe kelime koca bir tren olabilir: ev, evim, evimde. |
| KI-tty (gentle) | Hmm, zeig auf jede Lücke. Eine Lücke heisst: Ein neues Wort beginnt. | Hmm, her boşluğu göster. Boşluk, yeni bir kelimenin başladığını gösterir. |

### A3.2 The wagons are chameleons too

**Screen:** Locomotive "okul" (school). The child hooks on the "im" wagon; it wobbles and changes to
"um". The "de" wagon changes to "da". Result: "okulumda" (in meiner Schule), next to "evimde".

| | DE | TR |
|---|---|---|
| Question | Warum heisst es {tr:okulumda} und nicht {tr:okulimde}? | Neden okulumda diyoruz da okulimde demiyoruz? |
| Option a **(correct)** | Die Wagen passen sich an, wie bei {tr:ler} und {tr:lar}. | Vagonlar kelimeye uyuyor, tıpkı -ler ve -lar gibi. |
| Option b | Die Schule ist grösser als das Haus. | Okul evden daha büyük. |
| KI-tty (right) | Schnurr! Du erinnerst dich an das Chamäleon! Die Wagen hören auf den Selbstlaut davor. | Mır mır! Bukalemunu hatırladın! Vagonlar önlerindeki sesli harfi dinliyor. |
| KI-tty (gentle) | Hmm, sag beide Wörter laut. Welches klingt wie das Türkisch von Mama und Papa? | Hmm, iki kelimeyi de yüksek sesle söyle. Hangisi annenle babanın konuştuğu gibi? |

### A3.3 KI-tty is wrong: "kedimler"

**Screen:** KI-tty sits among her toy cats. Her train has the wagons in the wrong order: kedi + im + ler.

| | DE | TR |
|---|---|---|
| KI-tty | Das sind meine Katzen. Auf Türkisch: {tr:kedimler}! | Bak, bunlar benim kedimler! |
| Question | Welcher Zug ist gut gebaut? | Hangi tren doğru kurulmuş? |
| Options | {tr:kedilerim} **(correct)** / {tr:kedimler} | kedilerim **(correct)** / kedimler |
| Why a **(correct)** | Zuerst kommt der Wagen für viele, dann der Wagen für mein. | Önce -ler vagonu gelir, sonra -im vagonu. |
| Why b | Die Reihenfolge der Wagen ist egal. | Vagonların sırası önemli değil. |
| KI-tty (right) | Oh! Ich habe die Wagen vertauscht. Danke! Bei den Wagen spielt die Reihenfolge eine Rolle, wie bei Socken und Schuhen. | Aa! Vagonları karıştırmışım. Teşekkürler! Vagonlarda sıra önemli, tıpkı çorap ve ayakkabı gibi. |
| KI-tty (gentle) | Hmm, sag beide laut. Welches hast du schon einmal gehört? | Hmm, ikisini de yüksek sesle söyle. Hangisini daha önce duydun? |

### A3.4 In, into, out of

**Screen:** Three short animations: KI-tty sitting inside the house; KI-tty walking into the house;
KI-tty walking out of the house. Wagons "de", "e", "den". German cards: "im Haus", "ins Haus", "aus dem
Haus". The scenario is asked for the third animation.

| | DE | TR |
|---|---|---|
| Question | KI-tty kommt aus dem Haus. Welcher Wagen passt? | KI-tty kapıdan dışarı yürüyor. Hangi vagon uyar? |
| Options | {tr:de} / {tr:e} / {tr:den} **(correct)** | -de / -e / -den **(correct)** |
| Why a **(correct)** | {tr:den} heisst: weg von etwas. | -den, bir yerden uzaklaşmak demek. |
| Why b | {tr:den} ist das längste Stück. | -den en uzun parça. |
| KI-tty (right) | Schnurr! {tr:evde}: im Haus. {tr:eve}: ins Haus. {tr:evden}: aus dem Haus. Und am Morgen? {tr:okula}! Am Mittag? {tr:okuldan}! | Mır mır! Evde, eve, evden. Sabah okula, öğlen okuldan! Türkçe vagonu değiştiriyor, Almanca ise öndeki küçük kelimeleri: {de:im Haus, ins Haus, aus dem Haus}. |
| KI-tty (gentle) | Hmm, schau, wohin KI-tty geht. Hinein, hinaus, oder bleibt sie drin? | Hmm, KI-tty nereye gidiyor, bak. İçeri mi, dışarı mı, yoksa içeride mi kalıyor? |

(Swiss children usually come home at midday, so "am Mittag von der Schule" is part of her day.)

### A3.5 KI-tty is wrong: one word, a whole sentence

**Screen:** KI-tty holds a stack of German word cards: "Ich", "bin", "zu", "Hause". On the Turkish side
the child builds ev + de + yim.

| | DE | TR |
|---|---|---|
| KI-tty | Ich glaube, für Ich bin zu Hause braucht Türkisch auch vier Wörter, so wie Deutsch! | Bence Türkçede de {de:Ich bin zu Hause} gibi en az dört kelime gerekir! |
| Question | Wie viele Wörter braucht Türkisch? | Türkçe kaç kelime kullanıyor? |
| Options | ein Wort **(correct)** / zwei Wörter / vier Wörter | bir kelime **(correct)** / iki kelime / dört kelime |
| Why a **(correct)** | Der letzte Wagen {tr:yim} heisst: ich bin. | Son vagon -yim, ben olduğumu söylüyor. |
| Why b | Türkisch lässt Wörter weg, weil es schneller ist. | Türkçe hızlı olmak için kelimeleri atlıyor. |
| KI-tty (right) | Oh, da habe ich mich vertan! {tr:Evdeyim} ist ein einziges Wort und ein ganzer Satz. Wow! | Aa, yanılmışım! Evdeyim tek bir kelime, ama koca bir cümle. Vay canına! |
| KI-tty (gentle) | Hmm, zähl die Lücken im türkischen Satz. | Hmm, Türkçe cümledeki boşlukları say. |

### A3.6 Long words: bricks or wagons?

**Screen:** Two very long words side by side: "Schokoladenkuchenstück" and "evlerimizde". The child
taps to split each one: Schokolade | n | kuchen | stück, and ev | ler | imiz | de.

| | DE | TR |
|---|---|---|
| Question | Beide Wörter sind lang. Wie sind sie gebaut? | İki kelime de uzun. Nasıl kurulmuşlar? |
| Option a **(correct)** | Deutsch steckt ganze Wörter zusammen wie Lego. Türkisch hängt kleine Wagen an. | Almanca bütün kelimeleri Lego gibi birleştiriyor. Türkçe küçük vagonlar takıyor. |
| Option b | Beide sind gleich gebaut. | İkisi de aynı şekilde kurulmuş. |
| KI-tty (right) | Schnurr! Zwei Sprachen, zwei Arten, lange Wörter zu bauen. {tr:evlerimizde} heisst: in unseren Häusern. | Mır mır! İki dil, uzun kelime kurmanın iki yolu. {de:Schokoladenkuchenstück}, bir dilim çikolatalı pasta demek. |
| KI-tty (gentle) | Hmm, tipp auf die Stücke. Kann man jedes Stück allein sagen? | Hmm, parçalara dokun. Her parça tek başına bir kelime mi? |

The gentle hint carries the insight: every German piece is a word on its own (Kuchen, Stück), while a
Turkish wagon (-imiz) is not.

---

## A4. Wo parkiert das Tu-Wort? / Hareket kelimesi nereye park eder? (word order)

**Big idea**

- DE: "Im Türkischen parkiert das Tu-Wort am Schluss, im Deutschen meistens auf dem zweiten Platz."
- TR: "Türkçede hareket kelimesi cümlenin sonuna park eder, Almancada ise çoğunlukla ikinci yere."
- (EN: In Turkish the action word parks at the end; in German usually in second place.)

"Parkieren" is the Swiss Standard German word, a small local touch.

**Name it:** DE "Das Tu-Wort heisst auch Verb." / TR "Hareket kelimesine fiil de denir."
[CHECK] Child-level terms: whether her class says "Verb", "Tunwort" or "Tu-Wort"; and whether
"hareket kelimesi" is a natural child term in Turkish (alternatives: "eylem", "iş kelimesi").

### A4.1 Build the sentence

**Screen:** A girl eating an apple. Word cards: "Ich", "esse", "einen Apfel" / "Ben", "bir elma",
"yiyorum". The verb cards carry a small car icon. The child arranges each sentence until it sounds
right; the voice reads her sentence as she builds it.

| | DE | TR |
|---|---|---|
| Question | Wo parkiert das Tu-Wort in jeder Sprache? | Hareket kelimesi her dilde nereye park ediyor? |
| Option a **(correct)** | Deutsch: auf Platz zwei. Türkisch: am Schluss. | Almancada ikinci yerde. Türkçede en sonda. |
| Option b | In beiden Sprachen am Schluss. | İki dilde de en sonda. |
| Option c | In beiden Sprachen ganz vorne. | İki dilde de en başta. |
| KI-tty (right) | Schnurr! Genau! Der gleiche Satz, aber das Tu-Wort parkiert an einem anderen Ort. | Mır mır! Bildin! Cümle aynı, ama hareket kelimesi başka bir yere park ediyor. |
| KI-tty (gentle) | Hmm, such das Kärtchen mit dem Auto. Wo steht es? | Hmm, arabalı kartı bul. Nerede duruyor? |

### A4.2 Who is eating?

**Screen:** The card "Ben" is lifted away, leaving "Elma yiyorum." Then KI-tty takes a bite and the
Turkish card changes to "Elma yiyorsun." German shows "Ich esse" and "Du isst".

| | DE | TR |
|---|---|---|
| Question | {tr:Elma yiyorum.} Da fehlt {tr:ben}. Wer isst den Apfel? | Elma yiyorum. Burada ben yok. Elmayı kim yiyor? |
| Options | ich **(correct)** / du / KI-tty | ben **(correct)** / sen / KI-tty |
| Why a **(correct)** | Das Ende {tr:yorum} sagt schon: ich. | Sondaki -um zaten ben diyor. |
| Why b | Man muss raten. | Tahmin etmek lazım. |
| KI-tty (right) | Schnurr! Das türkische Tu-Wort trägt am Ende ein Namensschild. Auf Deutsch braucht man dafür das Wort ich. | Mır mır! Türkçe hareket kelimesinin sonunda bir isim etiketi var. Almancada ise {de:ich} kelimesi lazım. |
| KI-tty (gentle) | Hmm, hör auf das Ende: {tr:yiyorum, yiyorsun}. Was ist anders? | Hmm, sonlarını dinle: yiyorum, yiyorsun. Ne farklı? |

### A4.3 KI-tty is wrong: German with a Turkish parking spot

| | DE | TR |
|---|---|---|
| KI-tty | Hör mal, mein Deutsch: Ich einen Apfel esse! | Dinle, Almancam çok iyi: {de:Ich einen Apfel esse!} |
| Question | Welcher Satz klingt auf Deutsch gut? | Almancada hangi cümle kulağa doğru geliyor? |
| Options | Ich esse einen Apfel. **(correct)** / Ich einen Apfel esse. | {de:Ich esse einen Apfel.} **(correct)** / {de:Ich einen Apfel esse.} |
| Why a **(correct)** | Im Deutschen parkiert das Tu-Wort auf Platz zwei. | Almancada hareket kelimesi ikinci yere park eder. |
| Why b | Kurze Wörter kommen zuerst. | Kısa kelimeler önce gelir. |
| KI-tty (right) | Oh! Ich habe Deutsch mit dem türkischen Parkplatz gesprochen. Danke! | Aa! Almancayı Türkçe park yeriyle konuşmuşum [CHECK]. Teşekkürler! |
| KI-tty (gentle) | Hmm, wie würde deine Lehrerin es sagen? | Hmm, öğretmenin bunu nasıl söylerdi? |

Educator note: this is the exact mix-up bilingual children make. Letting KI-tty make it removes the
shame from it and gives the child the reason, not just the correction.

Do **not** build a "KI-tty is wrong" scenario from Turkish word order. Turkish speech and songs often
move the verb (*devrik cümle*, for example "Yiyorum ben elmayı"), and that is not a mistake.

### A4.4 After "weil", German parks at the end too

**Screen:** Rain at the window; KI-tty stays inside. Cards: "Ich bleibe drinnen," then "weil", "es",
"regnet". When "weil" is placed, the parking spot at the end of the sentence lights up.

| | DE | TR |
|---|---|---|
| Question | Wo parkiert das Tu-Wort nach weil? | {de:weil} kelimesinden sonra hareket kelimesi nereye park ediyor? |
| Options | am Schluss **(correct)** / auf Platz zwei | en sonda **(correct)** / ikinci yerde |
| Why a **(correct)** | Nach weil geht das Tu-Wort ans Ende, fast wie im Türkischen. | {de:weil} kelimesinden sonra hareket kelimesi sona gidiyor, tıpkı Türkçedeki gibi. |
| Why b | Weil Regen nass ist. | Çünkü yağmur ıslaktır. |
| KI-tty (right) | Schnurr! Nach weil macht Deutsch es wie Türkisch: Das Tu-Wort parkiert hinten. Und weisst du was? Jedes Mal, wenn du mir erklärst warum, sagst du weil! | Mır mır! {de:weil} gelince Almanca, Türkçe gibi davranıyor: hareket kelimesi en sona park ediyor. Türkçede de hep sonda: Dışarı çıkmıyorum, çünkü yağmur yağıyor. |
| KI-tty (gentle) | Hmm, sag den Satz laut: weil es regnet. Welches Wort kommt zuletzt? | Hmm, cümleyi dinle: {de:weil es regnet}. En son hangi kelime geliyor? |

Option b is a joke that is also a "weil" sentence; children enjoy spotting it. This scenario ties
straight into principle 3 of the spec: every "why" answer in German starts with "weil".

### A4.5 The sandwich verb: aufräumen

**Screen:** The card "aufräumen" is dropped into "Ich ... mein Zimmer." It splits: "räume" stays in
place two, "auf" slides to the end, and a sandwich picture forms around "mein Zimmer". Turkish side:
"Odamı topluyorum.", the verb in one piece at the end. Second example: "Ich ziehe meine Jacke an." /
"Ceketimi giyiyorum."

| | DE | TR |
|---|---|---|
| Question | Was macht das Wort aufräumen im Satz? | {de:aufräumen} kelimesi cümlede ne yapıyor? |
| Option a **(correct)** | Es teilt sich: räume bleibt vorne, auf geht ans Ende. | İkiye bölünüyor: {de:räume} önde kalıyor, {de:auf} sona gidiyor. |
| Option b | Es bleibt ganz. | Hiç bölünmüyor. |
| KI-tty (right) | Schnurr! Wie ein Sandwich: Brot vorne, Brot hinten, mein Zimmer in der Mitte. Türkisch braucht kein Sandwich. Das Tu-Wort bleibt ganz und parkiert am Schluss. | Mır mır! Sandviç gibi: önde ekmek, arkada ekmek, ortada {de:mein Zimmer}. Türkçede sandviç yok. Hareket kelimesi bütün kalıyor ve en sona park ediyor. |
| KI-tty (gentle) | Hmm, schau auf das letzte Wort im Satz. Woher kommt es? | Hmm, cümlenin son kelimesine bak. Nereden geldi? |

### A4.6 Making a question

**Screen:** Statement cards "Du isst einen Apfel." / "Elma yiyorsun." The child taps a question-mark
button. German: the verb card jumps to the front, "Isst du einen Apfel?". Turkish: a small card slides
in, "Elma yiyor musun?".

| | DE | TR |
|---|---|---|
| Question | Wie wird aus dem Satz eine Frage? | Cümle nasıl soru oluyor? |
| Option a **(correct)** | Deutsch: Das Tu-Wort springt nach vorne. Türkisch: Ein kleines Fragewort kommt dazu. | Almancada hareket kelimesi başa zıplıyor. Türkçede küçük bir soru kelimesi ekleniyor. |
| Option b | Beide Sprachen hängen ein Fragewort an. | İki dil de bir soru kelimesi ekliyor. |
| Option c | Beide drehen den ganzen Satz um. | İkisi de bütün cümleyi ters çeviriyor. |
| KI-tty (right) | Schnurr! Deutsch tauscht die Plätze. Türkisch hängt ein Fragewörtchen an. Und das Fragewörtchen ist ein Chamäleon: {tr:mi, mı, mu, mü}! | Mır mır! Almanca yer değiştiriyor. Türkçe küçük bir soru kelimesi ekliyor. Bu soru kelimesi de bir bukalemun: mi, mı, mu, mü! |
| KI-tty (gentle) | Hmm, schau, welches Kärtchen sich bewegt hat. | Hmm, hangi kartın hareket ettiğine bak. |

---

## A5. Hüte für Wörter / Kelimelerin şapkası (articles)

**Big idea**

- DE: "Im Deutschen trägt jedes Wort für ein Ding einen kleinen Hut, der, die oder das, aber im Türkischen gehen die Wörter ohne Hut."
- TR: "Almancada her isim küçük bir şapka takar, der, die ya da das, ama Türkçede kelimeler şapkasız gezer."
- (EN: In German every noun wears a little hat, der, die or das; Turkish words go without a hat.)

**Name it:** DE "Diese Hüte heissen Begleiter oder Artikel." [CHECK which term her class uses] /
TR "Almancada bu şapkalara {de:Artikel} denir. Türkçede böyle bir şapka yok."

Educator note: articles are the hardest part of German for a child whose other language has none.
This module does not drill them. It gives her three reliable tricks (-chen and -li make "das";
many things always wear "die"; learn every new word with its hat) and an explanation for why it is
hard, so it never feels like her fault. Colour the hats the way Swiss schools commonly do (der blue,
die red, das green) [CHECK with her teacher's colours].

### A5.1 The hat shop

**Screen:** Kitchen objects: Tisch, Lampe, Buch / masa, lamba, kitap. Three hat pegs over the German
side. The Turkish side has no pegs. The child hangs a hat on each German word; Anna reads the result.

| | DE | TR |
|---|---|---|
| Question | Was trägt das türkische Wort statt einem Hut? | Türkçe kelime şapka yerine ne takıyor? |
| Option a **(correct)** | Nichts. Das Wort steht allein. | Hiçbir şey. Kelime tek başına duruyor. |
| Option b | Auch der, die oder das. | O da der, die ya da das takıyor. |
| Option c | Ein Schwänzchen. | Bir kuyruk. |
| KI-tty (right) | Schnurr! Türkische Wörter brauchen keinen Hut. Darum sind der, die, das am Anfang knifflig, auch für Erwachsene! | Mır mır! Türkçe kelimelerin şapkaya ihtiyacı yok. O yüzden {de:der, die, das} başta zor gelir, büyüklere bile! |
| KI-tty (gentle) | Hmm, schau über das türkische Wort. Siehst du einen Hut? | Hmm, Türkçe kelimenin üstüne bak. Şapka görüyor musun? |

### A5.2 KI-tty is wrong: "the hat tells you boy or girl"

**Screen:** KI-tty puts on a blue hat and a red hat. The child tests KI-tty's idea with three cards:
"der Löffel", "die Gabel", "das Mädchen".

| | DE | TR |
|---|---|---|
| KI-tty | Ich weiss es! Der ist für Buben, die ist für Mädchen! | Ben biliyorum! {de:der} erkekler için, {de:die} kızlar için! |
| Question | Hat KI-tty recht? | KI-tty haklı mı? |
| Options | Ja, das stimmt. / Das stimmt nicht immer. **(correct)** | Evet, doğru. / Her zaman doğru değil. **(correct)** |
| Why a **(correct)** | Ein Mädchen ist ein Mädchen, aber man sagt: das Mädchen. | Kız bir kızdır, ama Almancada {de:das Mädchen} denir. |
| Why b | Ein Löffel ist ein Bub. | Kaşık bir erkektir. |
| KI-tty (right) | Oh! Der Hut ist ein Wort-Hut, kein Buben-Hut und kein Mädchen-Hut. Danke! Ein Löffel ist ja kein Bub. | Aa! Bu şapka kelimenin şapkası, erkek ya da kız şapkası değil. Teşekkürler! Kaşık erkek değil ki. |
| KI-tty (gentle) | Hmm, schau dir das Kärtchen mit dem Mädchen an. Welcher Hut steht dort? | Hmm, kız kartına bak. Üstünde hangi şapka var? |

"Bub" is the Swiss (and southern) Standard German word for boy.

### A5.3 One word for er, sie and es

**Screen:** Three pictures, each playing: a boy, a girl, a kitten. German under each: "Er spielt.",
"Sie spielt.", "Es spielt." Turkish under all three: "O oynuyor."

| | DE | TR |
|---|---|---|
| Question | Wie viele Wörter braucht Türkisch für er, sie und es? | Türkçe {de:er, sie, es} için kaç kelime kullanıyor? |
| Options | eins **(correct)** / zwei / drei | bir **(correct)** / iki / üç |
| Why a **(correct)** | Türkisch sagt für alle {tr:o}. | Türkçe hepsi için o diyor. |
| Why b | Die Kinder sind gleich gross. | Çocuklar aynı boyda. |
| KI-tty (right) | Schnurr! Türkisch sagt {tr:o} für alle. Darum sagen Kinder, die Türkisch sprechen, manchmal er zu einem Mädchen. Jetzt weisst du, warum! | Mır mır! Türkçe herkes için o diyor. Bu yüzden Türkçe konuşan çocuklar Almancada bazen bir kız için {de:er} diyor. Artık nedenini biliyorsun! |
| KI-tty (gentle) | Hmm, schau unter die drei Bilder. Wie viele verschiedene türkische Wörter siehst du? | Hmm, üç resmin altına bak. Kaç farklı Türkçe kelime görüyorsun? |

### A5.4 KI-tty is wrong: the -chen hat

**Screen:** One sleeping kitten and the sentence "... Kätzchen schläft." KI-tty puts "die" on it,
because Katze wears "die". More cards follow: der Hund / das Hündchen, der Baum / das Bäumchen,
die Blume / das Blümchen.

| | DE | TR |
|---|---|---|
| KI-tty | Die Katze trägt die. Also: die Kätzchen schläft! | {de:Katze} kelimesi {de:die} takıyor. O zaman: {de:die Kätzchen schläft}! |
| Question | Welchen Hut trägt das Kätzchen? | {de:Kätzchen} hangi şapkayı takıyor? |
| Options | der / die / das **(correct)** | {de:der} / {de:die} / {de:das} **(correct)** |
| Why a **(correct)** | Wörter mit chen am Schluss tragen immer das. | Sonu {de:chen} ile biten kelimeler hep {de:das} takar. |
| Why b | Kleine Tiere tragen immer die. | Küçük hayvanlar hep {de:die} takar. |
| KI-tty (right) | Oh, da habe ich mich vertan! Das Kätzchen. Du hast einen Hut-Trick gefunden: chen macht immer das. Und in der Schweiz: das Gipfeli, das Rüebli, das Müesli. Auch li macht das! | Aa, yanılmışım! {de:Das Kätzchen}. Bir şapka numarası buldun: {de:chen} hep {de:das} yapar. İsviçre'de de öyle: {de:das Gipfeli, das Rüebli, das Müesli}. {de:li} de {de:das} yapar! |
| KI-tty (gentle) | Hmm, schau die anderen Kärtchen an: das Hündchen, das Bäumchen. Was haben sie gemeinsam? | Hmm, öbür kartlara bak: {de:das Hündchen, das Bäumchen}. Ortak noktaları ne? |

### A5.5 ein, eine and bir

**Screen:** A picnic basket: "ein Apfel, eine Birne, ein Ei" / "bir elma, bir armut, bir yumurta".

| | DE | TR |
|---|---|---|
| Question | Verändert sich {tr:bir}? | Bir kelimesi değişiyor mu? |
| Option a **(correct)** | Nein, {tr:bir} bleibt immer gleich. | Hayır, bir hep aynı kalıyor. |
| Option b | Ja, wie ein und eine. | Evet, {de:ein} ve {de:eine} gibi. |
| Why a **(correct)** | Türkisch hat keine Hüte. Darum muss sich {tr:bir} nicht anpassen. | Türkçede şapka yok. O yüzden bir kelimesinin değişmesi gerekmiyor. |
| Why b | Weil Äpfel und Birnen Obst sind. | Çünkü elma da armut da meyve. |
| KI-tty (right) | Schnurr! Im Deutschen passt sich ein an den Hut an: der Apfel, ein Apfel. Die Birne, eine Birne. Im Türkischen bleibt {tr:bir} immer {tr:bir}. | Mır mır! Almancada {de:ein}, kelimenin şapkasına uyuyor: {de:der Apfel, ein Apfel. Die Birne, eine Birne.} Türkçede bir hep bir. |
| KI-tty (gentle) | Hmm, sag alle drei laut. Hörst du einen Unterschied? | Hmm, üçünü de yüksek sesle söyle. Bir fark duyuyor musun? |

### A5.6 Many things, one hat

**Screen:** The child adds more of each object: der Apfel / die Äpfel, das Buch / die Bücher,
die Katze / die Katzen. The three hat colours all change to the same colour.

| | DE | TR |
|---|---|---|
| Question | Welchen Hut tragen alle, wenn es viele sind? | Çok olunca hepsi hangi şapkayı takıyor? |
| Options | der / die **(correct)** / das | {de:der} / {de:die} **(correct)** / {de:das} |
| Why a **(correct)** | Bei vielen gibt es nur einen Hut: die. | Çokluk için tek bir şapka var: {de:die}. |
| Why b | Weil Äpfel rot sind. | Çünkü elmalar kırmızı. |
| KI-tty (right) | Schnurr! Ein toller Trick: Bei vielen heisst es immer die. Und weisst du noch? Der Löffel, die Löffel. Nur der Hut zeigt, dass es viele sind! | Mır mır! Harika bir numara: Çok olunca hep {de:die}. Hatırlıyor musun? {de:Der Löffel, die Löffel.} Çok olduğunu sadece şapka gösteriyor! |
| KI-tty (gentle) | Hmm, schau auf die Hüte. Wie viele Farben siehst du noch? | Hmm, şapkalara bak. Kaç renk kaldı? |

For the parent: "always die" holds for the basic form (who or what is doing something). After words
like "mit" it changes ("mit den Äpfeln"). That comes much later.

---

## A6. Wörter auf Reisen / Yolculuğa çıkan kelimeler (shared, borrowed and Swiss words)

**Big idea**

- DE: "Wörter reisen von Land zu Land, und manchmal sieht ein Wort gleich aus, aber es bedeutet etwas ganz anderes."
- TR: "Kelimeler ülkeden ülkeye yolculuk eder; bazen bir kelime aynı görünür ama bambaşka bir şey demektir."
- (EN: Words travel from country to country, and sometimes a word looks the same but means something else.)

**Name it:** DE "Ein Wort, das aus einer anderen Sprache kommt, heisst Lehnwort." / TR "Başka bir
dilden gelen kelimeye alıntı kelime denir." Words that look alike but mean different things are
"verkleidete Wörter" / "kılık değiştirmiş kelimeler" in this module (the linguists' term is "falsche
Freunde"; Turkish: "yanıltıcı kelimeler" [CHECK]).

### A6.1 Travellers from Turkish to German

**Screen:** A map with Switzerland and Türkiye. Words with little suitcases travel: yoğurt to Joghurt,
kahve to Kaffee. The child matches pairs by listening (Yelda, then Anna).

| | DE | TR |
|---|---|---|
| Question | Woher kommt das Wort Joghurt? | {de:Joghurt} kelimesi nereden geliyor? |
| Options | aus dem Türkischen **(correct)** / aus dem Englischen / aus dem Japanischen | Türkçeden **(correct)** / İngilizceden / Japoncadan |
| Why a **(correct)** | Es klingt fast gleich wie {tr:yoğurt}. | Neredeyse yoğurt gibi duyuluyor. |
| Why b | Joghurt ist weiss. | Yoğurt beyaz. |
| KI-tty (right) | Schnurr! Joghurt ist aus dem Türkischen zu uns gereist. Und Kaffee kommt von {tr:kahve}! Wenn du Joghurt isst, isst du ein bisschen Türkisch. | Mır mır! Yoğurt, Türkçeden Almancaya yolculuk etmiş. {de:Kaffee} kelimesi de kahve kelimesinden geliyor! Yoğurt yerken biraz Türkçe yiyorsun! |
| KI-tty (gentle) | Hmm, hör dir beide Wörter an. Klingen sie ähnlich? | Hmm, iki kelimeyi de dinle. Birbirine benziyor mu? |

For the parent: Kaffee reached German through Italian, from Turkish *kahve*, which comes from Arabic.
The child-level statement is a simplification. The tulip is another nice story for later: "Tulpe" goes
back to Turkish *tülbent* (turban), because the flower looks like one.

### A6.2 Travellers from German to Turkish

**Screen:** Pairs: Autobahn / otoban, Schalter / şalter, Eisberg / aysberg [CHECK]. The Turkish words are
shown spelled the way they sound.

| | DE | TR |
|---|---|---|
| Question | Welches türkische Wort ist aus dem Deutschen gereist? | Hangi Türkçe kelime Almancadan gelmiş? |
| Options | {tr:otoban} **(correct)** / {tr:elma} / {tr:kedi} | otoban **(correct)** / elma / kedi |
| Why a **(correct)** | Es klingt wie Autobahn, nur anders geschrieben. | {de:Autobahn} gibi duyuluyor, sadece farklı yazılıyor. |
| Why b | Es ist ein langes Wort. | Uzun bir kelime. |
| KI-tty (right) | Schnurr! Türkisch schreibt Wörter so, wie man sie hört. Aus Autobahn wird {tr:otoban}. Aus Schalter wird {tr:şalter}. | Mır mır! Türkçe kelimeleri duyulduğu gibi yazar. {de:Autobahn}, otoban olmuş. {de:Schalter}, şalter olmuş. |
| KI-tty (gentle) | Hmm, hör dir {tr:otoban} an. An welches deutsche Wort denkst du? | Hmm, otoban kelimesini dinle. Hangi Almanca kelimeyi hatırlatıyor? |

A second insight hides here: German "sch" and Turkish "ş" are the same sound, written differently.

### A6.3 Swiss and Turkish: French cousins

**Screen:** A Swiss railway station. Three columns: "Schweiz", "Deutschland", "Türkei". Rows:

| Schweiz | Deutschland | Türkei |
|---|---|---|
| Billett | Fahrkarte | bilet |
| Perron | Bahnsteig | peron |
| Lavabo | Waschbecken | lavabo |
| Camion | Lastwagen | kamyon |

The child links the two words in each row that sound alike.

| | DE | TR |
|---|---|---|
| Question | Welche Wörter sind sich ähnlich: die Schweizer und die deutschen, oder die Schweizer und die türkischen? | Hangileri birbirine benziyor: İsviçre'dekilerle Almanya'dakiler mi, yoksa İsviçre'dekilerle Türkçedekiler mi? |
| Option a **(correct)** | Die Schweizer und die türkischen. | İsviçre'dekilerle Türkçedekiler. |
| Option b | Die Schweizer und die deutschen. | İsviçre'dekilerle Almanya'dakiler. |
| Why a **(correct)** | Beide haben diese Wörter aus dem Französischen geholt. | İkisi de bu kelimeleri Fransızcadan almış. |
| Why b | Die Schweiz ist ganz nahe bei der Türkei. | İsviçre, Türkiye'ye çok yakın. |
| KI-tty (right) | Schnurr! Eine Überraschung, oder? In der Schweiz spricht man auch Französisch. Und Türkisch hat früher viele Wörter aus Frankreich geholt. So sind Billett und {tr:bilet} Cousins! | Mır mır! Şaşırtıcı, değil mi? İsviçre'de Fransızca da konuşuluyor. Türkçe de eskiden Fransızcadan çok kelime almış. Yani {de:Billett} ile bilet kuzen! |
| KI-tty (gentle) | Hmm, hör dir jede Reihe an. Welche zwei klingen fast gleich? | Hmm, her satırı dinle. Hangi ikisi neredeyse aynı duyuluyor? |

This is the most "thinking" scenario in the module: it breaks the obvious assumption (Swiss German is
closest to German German) with evidence the child gathers herself, and it is true to her daily life.

### A6.4 KI-tty is wrong: "Mama" means food?

**Screen:** A kitchen. A child in the picture calls "Mama!" in German. KI-tty runs to her food bowl.

| | DE | TR |
|---|---|---|
| KI-tty | Mama? Juhu, Futter! Auf Türkisch heisst {tr:mama} doch Katzenfutter! | Mama mı? Yaşasın, yemek! Türkçede mama, kedi yemeği demek! |
| Question | Wen ruft das Kind, wenn es auf Deutsch Mama ruft? | Çocuk Almanca {de:Mama} diye seslenince kimi çağırıyor? |
| Options | seine Mutter **(correct)** / das Katzenfutter | annesini **(correct)** / kedi mamasını |
| Why a **(correct)** | Das gleiche Wort bedeutet in jeder Sprache etwas anderes. | Aynı kelime her dilde başka bir anlama geliyor. |
| Why b | KI-tty hat Hunger. | KI-tty'nin karnı aç. |
| KI-tty (right) | Oh! Ich dachte, es gibt Futter. Mama ist ein verkleidetes Wort. Noch eins: Kiosk. In der Schweiz kaufst du dort Zeitungen und Kaugummi. Auf Türkisch ist {tr:köşk} ein grosses, schönes Haus! | Aa! Yemek var sandım. {de:Mama} kılık değiştirmiş bir kelime. Bir tane daha: {de:Kiosk}. İsviçre'de oradan gazete ve sakız alırsın. Türkçede ise köşk, büyük ve güzel bir ev! |
| KI-tty (gentle) | Hmm, schau, wer zur Tür hereinkommt, wenn das Kind ruft. | Hmm, çocuk seslenince kapıdan kim giriyor, bak. |

Option b is true but is not the reason: a good chance to notice that "true" and "the reason" are
different things.

### A6.5 Sounds alike: Ball and bal

**Screen:** A listening game. Anna says "Ball", Yelda says "bal"; Anna says "Bein", Yelda says "beyin".
The child drags each word to a picture: ball, honey, leg, brain.

| | DE | TR |
|---|---|---|
| Question | Ball und {tr:bal}: Klingen sie gleich? Bedeuten sie das Gleiche? | {de:Ball} ve bal: Aynı mı duyuluyor? Aynı şey mi demek? |
| Option a **(correct)** | Sie klingen fast gleich, aber sie bedeuten etwas anderes. | Neredeyse aynı duyuluyorlar, ama farklı şeyler demek. |
| Option b | Sie klingen gleich und bedeuten das Gleiche. | Aynı duyuluyorlar ve aynı şey demek. |
| KI-tty (right) | Schnurr! Ein Ball aus Honig wäre sehr klebrig! Und {tr:beyin} ist nicht das Bein, sondern das Gehirn. Mit dem Gehirn denkst du, mit den Beinen rennst du. | Mır mır! Baldan bir top yapış yapış olurdu! {de:Bein} de beyin değil, bacak demek. Beyninle düşünürsün, bacaklarınla koşarsın. |
| KI-tty (gentle) | Hmm, schau auf die Bilder. Kann man einen Ball essen? | Hmm, resimlere bak. Top yenir mi? |

### A6.6 KI-tty is wrong: translating word by word

**Screen:** The dinner table; Mama has cooked. KI-tty wants to say the Turkish "Eline sağlık" in German
and translates it word by word.

| | DE | TR |
|---|---|---|
| KI-tty | Ich sage Mama auf Deutsch: Gesundheit für deine Hand! | Eline sağlık demek istiyorum, ama Almanca. Kelime kelime çeviriyorum: {de:Gesundheit für deine Hand!} |
| Question | Was sagt man auf Deutsch nach einem feinen Essen? | Almancada güzel bir yemekten sonra ne denir? |
| Options | Danke, das war sehr fein! **(correct)** / Gesundheit für deine Hand! | {de:Danke, das war sehr fein!} **(correct)** / {de:Gesundheit für deine Hand!} |
| Why a **(correct)** | Man kann nicht immer Wort für Wort übersetzen. Man muss sagen, was man meint. | Her zaman kelime kelime çeviremezsin. Ne demek istediğini söylemelisin. |
| Why b | Deutsch hat kein Wort für Hand. | Almancada el için kelime yok. |
| KI-tty (right) | Oh! Gesundheit für deine Hand klingt auf Deutsch sehr lustig. Manche Sätze wohnen nur in einer Sprache. Auf Türkisch gibt es noch mehr davon, zum Beispiel {tr:kolay gelsin}. Das sagt man zu jemandem, der arbeitet. | Aa! {de:Gesundheit für deine Hand} Almancada çok komik duyuluyor. Bazı sözler sadece bir dilde yaşar. Türkçede böyle sözler çok, mesela kolay gelsin. Almancada bunun tam karşılığı yok. |
| KI-tty (gentle) | Hmm, stell dir vor, deine Lehrerin hat gekocht. Was sagst du zu ihr? | Hmm, öğretmeninin yemek yaptığını düşün. Ona Almanca ne dersin? |

"Fein" for tasty food is everyday Swiss Standard German.

### A6 reference: Swiss Standard German words (for future content)

Words I am confident are standard in written Swiss Standard German (Helvetisms), with the word used in
Germany and the Turkish word:

| Swiss Standard German | Germany | Turkish | Note |
|---|---|---|---|
| das Velo | das Fahrrad | bisiklet | |
| das Trottoir | der Gehweg | kaldırım | |
| das Znüni / das Zvieri | Pausenbrot / Nachmittagsimbiss | (no single word; "beslenme" for the school snack) | literally "at nine" / "at four" |
| die Glace | das Eis | dondurma | pronounced like French |
| das Rüebli | die Möhre, die Karotte | havuç | |
| das Gipfeli | das Croissant | kruvasan | |
| das Billett | die Fahrkarte | bilet | French loan in both |
| der Perron | der Bahnsteig | peron | French loan in both |
| das Lavabo | das Waschbecken | lavabo | French loan in both |
| der Camion | der Lastwagen | kamyon | French loan in both |
| das Trottinett | der Tretroller | scooter | |
| das Tram | die Strassenbahn | tramvay | neuter in Switzerland |
| parkieren, grillieren | parken, grillen | park etmek, ızgara yapmak | |
| der Bub | der Junge | erkek çocuk | also southern Germany and Austria |
| fein (food) | lecker | lezzetli | |
| das Spital | das Krankenhaus | hastane | |
| das Poulet | das Hähnchen | tavuk | |

Less sure, so not used in the text above: der Thek (school bag) [CHECK], die Finken (slippers)
[CHECK]. Swiss German **dialect** words (Grüezi, Chuchichäschtli, En Guete) are deliberately left out:
the app writes Swiss Standard German, not dialect.

---

# Part B: Full bilingual text for Module 1

Module title: DE "Spielt die Reihenfolge eine Rolle?" / TR "Sıra önemli mi?"

German follows Swiss Standard spelling (ss, never ß). In Turkish, "anne" and "baba" are written as
family nouns: capitalised at the start of a sentence, lowercase in the middle, with suffixes attached
directly ("anneye", "babaya") [CHECK whether the parent prefers them capitalised as names].

## B0. Shared lines (used in every story)

| Use | DE | TR |
|---|---|---|
| Module intro | Miau! Spielt die Reihenfolge eine Rolle? Komm, wir finden es heraus! | Miyav! Sıra önemli mi? Gel, birlikte bulalım! |
| Button: same | gleich | aynı |
| Button: different | anders | farklı |
| Compare step | Schau dir beide Bilder an. | İki resme de bak. |
| Why prompt | Warum ist das so? Wähle einen Grund. | Peki neden? Bir sebep seç. |
| Replay button label | Nochmal hören | Tekrar dinle |
| Next button | Weiter | Devam |
| End of a story (praise) | Du hast genau hingeschaut! | Çok iyi baktın! |
| End of the module | Du denkst wie eine richtige Forscherin! | Tıpkı gerçek bir kâşif gibi düşünüyorsun! |
| Sleepy goodbye | Ich bin ein bisschen müde. Danke fürs Mitdenken! Bis bald. | Biraz uykum geldi. Benimle düşündüğün için teşekkürler! Görüşürüz. |

Each story below lists: Scene, Do (instruction for the action), Question, the "why" options with the
correct one marked, the reaction to a right answer, and two gentle reactions: one if the "same or
different" choice needs another look, one if the reason needs another look. Neither ever says "wrong".

## B1. Story 1: Apples from Papa and Mama

| | DE | TR |
|---|---|---|
| Scene | Miau! Papa gibt dir 2 Äpfel. Dann gibt dir Mama 3 Äpfel. | Miyav! Baba sana 2 elma veriyor. Sonra anne sana 3 elma veriyor. |
| Scene, second version | Und jetzt andersherum: Zuerst gibt dir Mama 3 Äpfel, dann Papa 2. | Şimdi tersini yapalım: Önce anne 3 elma veriyor, sonra baba 2 elma. |
| Do | Leg die Äpfel in deinen Korb. | Elmaları sepetine koy. |
| Question | Zähl nach: Hast du beide Male gleich viele Äpfel? Gleich oder anders? | Say bakalım: İkisinde de aynı sayıda elma var mı? Aynı mı, farklı mı? |
| Why a **(correct)** | Es sind die gleichen Äpfel. Nur die Reihenfolge ist anders. | Elmalar aynı. Sadece sıra farklı. |
| Why b | Mama gibt mehr, darum muss sie zuerst kommen. | Anne daha çok veriyor, o yüzden önce o vermeli. |
| Why c | Wer zuerst gibt, gibt mehr. | Önce veren daha çok vermiş olur. |
| Right | Schnurr! Genau! 2 plus 3 gibt 5. 3 plus 2 gibt auch 5. Beim Zusammenzählen spielt die Reihenfolge keine Rolle. | Mır mır! Bildin! 2 artı 3, 5 eder. 3 artı 2 de 5 eder. Toplarken sıra önemli değil. |
| Gentle (same or different) | Hmm, lass uns zusammen zählen. Eins, zwei, drei, vier, fünf. Und im anderen Korb? | Hmm, hadi birlikte sayalım. Bir, iki, üç, dört, beş. Peki öbür sepette? |
| Gentle (why) | Hmm, schau noch einmal. Sind es andere Äpfel, oder nur eine andere Reihenfolge? | Hmm, bir daha bak. Elmalar mı farklı, yoksa sadece sıra mı? |

## B2. Story 2: Paying with Franken

| | DE | TR |
|---|---|---|
| Scene | Miau! Wir kaufen 2 Kugeln Glace. Sie kosten 8 Franken. Du bezahlst zuerst 5 Franken, dann 2 Franken, dann einen Franken. | Miyav! İki top dondurma alıyoruz. 8 frank [CHECK] tutuyor. Sen önce 5 frank veriyorsun, sonra 2 frank, sonra 1 frank. |
| Scene, second version | Ich will auch eine Glace! Ich zahle andersherum: zuerst einen Franken, dann 2 Franken, dann 5 Franken. | Ben de dondurma istiyorum! Ben tersten ödüyorum: önce 1 frank, sonra 2 frank, sonra 5 frank. |
| Do | Leg die Münzen auf den Tisch. | Paraları masaya koy. |
| Question | Haben wir beide gleich viel bezahlt? Gleich oder anders? | İkimiz de aynı parayı mı verdik? Aynı mı, farklı mı? |
| Why a **(correct)** | Es sind die gleichen Münzen, nur in einer anderen Reihenfolge. | Paralar aynı, sadece sıraları farklı. |
| Why b | Die grosse Münze zählt mehr, wenn sie zuerst kommt. | Büyük para önce gelirse daha çok sayılır. |
| Why c | Wer zuletzt zahlt, zahlt weniger. | En son ödeyen daha az öder. |
| Right | Schnurr! Genau! 5 plus 2 plus 1 gibt 8. 1 plus 2 plus 5 gibt auch 8. Wir haben beide 8 Franken bezahlt. | Mır mır! Bildin! 5 artı 2 artı 1, 8 eder. 1 artı 2 artı 5 de 8 eder. İkimiz de 8 frank verdik. |
| Gentle (same or different) | Hmm, lass uns die Münzen zusammen zählen. Fünf. Zwei dazu: sechs, sieben. Noch einer dazu: acht. Und bei mir? | Hmm, hadi paraları birlikte sayalım. Beş. İki ekle: altı, yedi. Bir daha ekle: sekiz. Peki benimkiler? |
| Gentle (why) | Hmm, schau die Münzen an. Sind es andere Münzen, oder nur eine andere Reihenfolge? | Hmm, paralara bak. Paralar mı farklı, yoksa sadece sıra mı? |

Swiss coins in the picture: 5 Franken, 2 Franken, 1 Franken. "Glace" is the Swiss Standard German word
for ice cream; test how Anna pronounces it (see C7).

## B3. Story 3: Five apples, two apples

| | DE | TR |
|---|---|---|
| Scene | Miau! Du hast 5 Äpfel. Du schenkst Mama 2 Äpfel. | Miyav! 5 elman var. Anneye 2 elma veriyorsun. |
| Scene, second version | Jetzt hast du nur 2 Äpfel. Kannst du Papa 5 Äpfel schenken? | Şimdi sadece 2 elman var. Babaya 5 elma verebilir misin? |
| Do | Gib die Äpfel weiter. | Elmaları ver. |
| Question | Schau dir beide Bilder an. Ist es gleich oder anders? | İki resme de bak. Aynı mı, farklı mı? |
| Why a **(correct)** | Ich kann nicht mehr verschenken, als ich habe. | Elimde olandan fazlasını veremem. |
| Why b | Es ist wie beim Zusammenzählen. Die Reihenfolge ist egal. | Toplamadaki gibi, sıra önemli değil. |
| Why c | Ich muss nur schneller verschenken. | Sadece daha hızlı vermem lazım. |
| Right | Schnurr! Genau! 5 Äpfel, 2 weg: Es bleiben 3. Aber mit 2 Äpfeln kannst du keine 5 verschenken. Beim Wegnehmen spielt die Reihenfolge eine Rolle! | Mır mır! Bildin! 5 elmadan ikisini verince 3 kalır. Ama 2 elmayla 5 elma veremezsin. Çıkarırken sıra önemli! |
| Gentle (same or different) | Hmm, lass es uns ausprobieren. Du hast 2 Äpfel. Gib einen. Gib noch einen. Oh, keine Äpfel mehr! Und es sind noch keine 5. | Hmm, hadi deneyelim. 2 elman var. Bir tane ver. Bir tane daha ver. Aa, elma kalmadı! Ama daha beş olmadı. |
| Gentle (why) | Hmm, wie viele Äpfel hast du? Und wie viele willst du verschenken? | Hmm, kaç elman var? Kaç elma vermek istiyorsun? |

## B4. Story 4: Getting off the train

| | DE | TR |
|---|---|---|
| Scene | Miau! Wir fahren Zug. Im Wagen sitzen 8 Leute. Am Bahnhof steigen 3 Leute aus. | Miyav! Trenle gidiyoruz. Vagonda 8 kişi oturuyor. İstasyonda 3 kişi iniyor. |
| Scene, second version | Jetzt ein anderer Wagen. Dort sitzen nur 3 Leute. Können 8 Leute aussteigen? | Şimdi başka bir vagon. Orada sadece 3 kişi var. 8 kişi inebilir mi? |
| Do | Lass die Leute aussteigen. | Yolcuları trenden indir. |
| Question | Schau dir beide Wagen an. Ist es gleich oder anders? | İki vagona da bak. Aynı mı, farklı mı? |
| Why a **(correct)** | Es können nicht mehr Leute aussteigen, als im Wagen sitzen. | Vagonda olandan daha fazla kişi inemez. |
| Why b | Der Zug ist gross, da haben alle Platz. | Tren büyük, herkes sığar. |
| Why c | Beim Aussteigen spielt die Reihenfolge keine Rolle. | İnerken sıra önemli değil. |
| Right | Schnurr! Genau! 8 Leute, 3 steigen aus: 5 bleiben sitzen. Aber aus einem Wagen mit 3 Leuten können keine 8 aussteigen. Wer wären die anderen 5? Gespenster? | Mır mır! Bildin! 8 kişiden üçü iniyor, 5 kişi kalıyor. Ama vagonda 3 kişi varsa, 8 kişi inemez. Diğer beşi kim olacak? Hayaletler mi? |
| Gentle (same or different) | Hmm, lass uns zusammen zählen. 3 Leute steigen aus: eins, zwei, drei. Der Wagen ist leer. Kann noch jemand aussteigen? | Hmm, hadi birlikte sayalım. 3 kişi iniyor: bir, iki, üç. Vagon boş. Başka inen olabilir mi? |
| Gentle (why) | Hmm, wie viele Leute sitzen im Wagen? Und wie viele sollen aussteigen? | Hmm, vagonda kaç kişi var? Kaç kişi inmeli? |

## B5. Story 5: Chairs for the puppet theatre

| | DE | TR |
|---|---|---|
| Scene | Miau! Wir stellen Stühle für ein Puppentheater auf. Es gibt 3 Reihen. In jeder Reihe stehen 2 Stühle. | Miyav! Kukla tiyatrosu için sandalye diziyoruz. 3 sıra [CHECK] var. Her sırada 2 sandalye var. |
| Do | Dreh das Bild. | Resmi çevir. |
| Scene, after turning | Jetzt sind es 2 Reihen. In jeder Reihe stehen 3 Stühle. | Şimdi 2 sıra var. Her sırada 3 sandalye var. |
| Question | Sind es gleich viele Stühle? Gleich oder anders? | Sandalye sayısı aynı mı? Aynı mı, farklı mı? |
| Why a **(correct)** | Es sind die gleichen Stühle. Ich sehe sie nur von der anderen Seite. | Sandalyeler aynı. Sadece başka taraftan bakıyorum. |
| Why b | Längere Reihen haben mehr Stühle. | Uzun sıralarda daha çok sandalye var. |
| Why c | Beim Drehen kommen Stühle dazu. | Çevirince sandalye ekleniyor. |
| Right | Schnurr! Genau! 3 mal 2 gibt 6. 2 mal 3 gibt auch 6. Beim Malrechnen spielt die Reihenfolge keine Rolle. | Mır mır! Bildin! 3 kere 2, 6 eder. 2 kere 3 de 6 eder. Çarparken sıra önemli değil. |
| Gentle (same or different) | Hmm, lass uns zusammen zählen. Zeig auf jeden Stuhl: eins, zwei, drei, vier, fünf, sechs. | Hmm, hadi birlikte sayalım. Her sandalyeyi göster: bir, iki, üç, dört, beş, altı. |
| Gentle (why) | Hmm, ist beim Drehen ein Stuhl dazugekommen? Oder ist einer weggegangen? | Hmm, çevirince yeni bir sandalye geldi mi? Ya da biri gitti mi? |

[CHECK] In Turkish, "sıra" means both "row" and "order", and the module is called "Sıra önemli mi?".
A reviewer should decide whether "3 sıra sandalye" confuses or whether it is a harmless, even nice,
double meaning. Alternative: "3 dizi". The same applies to Story 6.

## B6. Story 6: The egg box

| | DE | TR |
|---|---|---|
| Scene | Miau! Hier ist eine Eierschachtel. Von deiner Seite siehst du 2 Reihen. In jeder Reihe liegen 5 Eier. | Miyav! İşte bir yumurta kutusu. Senin tarafından 2 sıra görünüyor. Her sırada 5 yumurta var. |
| Scene, second version | Ich schaue von der Seite. Ich sehe 5 Reihen. In jeder Reihe liegen 2 Eier. | Ben yandan bakıyorum. 5 sıra görüyorum. Her sırada 2 yumurta var. |
| Do | Dreh die Schachtel. | Kutuyu çevir. |
| Question | Sind es gleich viele Eier? Gleich oder anders? | Yumurta sayısı aynı mı? Aynı mı, farklı mı? |
| Why a **(correct)** | Es ist die gleiche Schachtel. Wir schauen nur von einer anderen Seite. | Kutu aynı. Sadece başka yerden bakıyoruz. |
| Why b | KI-tty sieht mehr Reihen, also hat sie mehr Eier. | KI-tty daha çok sıra görüyor, o yüzden daha çok yumurta var. |
| Why c | Beim Drehen rollen Eier weg. | Kutu dönünce yumurtalar yuvarlanıp gidiyor. |
| Right | Schnurr! Genau! 2 mal 5 gibt 10. 5 mal 2 gibt auch 10. Die Eier bleiben, wo sie sind. Nur wir schauen anders. | Mır mır! Bildin! 2 kere 5, 10 eder. 5 kere 2 de 10 eder. Yumurtalar yerinde duruyor. Sadece biz farklı bakıyoruz. |
| Gentle (same or different) | Hmm, lass uns zusammen zählen. Immer 2 auf einmal: 2, 4, 6, 8, 10. | Hmm, hadi birlikte sayalım. İkişer ikişer: 2, 4, 6, 8, 10. |
| Gentle (why) | Hmm, ist ein Ei dazugekommen? Oder schauen wir nur von einer anderen Seite? | Hmm, yeni yumurta mı geldi? Yoksa sadece başka taraftan mı bakıyoruz? |

## B7. Story 7: KI-tty and the fish (KI-tty is wrong on purpose)

KI-tty's mood: proud at first, then confused, then happy.

| | DE | TR |
|---|---|---|
| Scene | Miau! Ich habe etwas herausgefunden! Beim Zusammenzählen ist die Reihenfolge egal. Also ist 7 minus 3 das Gleiche wie 3 minus 7. Stimmt doch, oder? | Miyav! Bir şey keşfettim! Toplarken sıra önemli değil. O zaman 7 eksi 3, 3 eksi 7 ile aynı. Değil mi? |
| Scene, first version | Komm, wir probieren es mit meinen Fischen aus. Ich habe 7 Fische. Ich esse 3. | Gel, balıklarımla deneyelim. 7 balığım var. Üçünü yiyorum. |
| Scene, second version | Jetzt habe ich 3 Fische. Ich will 7 essen. | Şimdi 3 balığım var. 7 balık yemek istiyorum. |
| Do | Nimm die Fische vom Teller. | Balıkları tabaktan al. |
| Question | Hat KI-tty recht? Ist 7 minus 3 gleich wie 3 minus 7? Gleich oder anders? | KI-tty haklı mı? 7 eksi 3, 3 eksi 7 ile aynı mı? Aynı mı, farklı mı? |
| Why a **(correct)** | Mit 3 Fischen kann KI-tty keine 7 essen. | 3 balıkla 7 balık yenmez [CHECK]. |
| Why b | Wegnehmen ist wie Zusammenzählen. | Çıkarmak da toplamak gibidir. |
| Why c | Wenn KI-tty schneller isst, geht es. | KI-tty hızlı yerse olur. |
| Right | Oh! Da habe ich mich vertan. Danke, dass du mir hilfst! 7 Fische, 3 gegessen: Es bleiben 4. Aber mit 3 Fischen kann ich keine 7 essen. | Aa! Yanılmışım. Bana yardım ettiğin için teşekkürler! 7 balıktan üçünü yersem 4 kalır. Ama elimde 3 balık varken 7 balık yiyemem. |
| Gentle (same or different) | Juhu, du denkst wie ich! Aber warte. Lass uns zählen. Ich habe 3 Fische. Ich esse einen. Noch einen. Noch einen. Oh, mein Teller ist leer! Wo sind die anderen 4? | Yaşasın, sen de benim gibi düşünüyorsun! Ama dur. Hadi sayalım. 3 balığım var. Birini yiyorum. Birini daha. Birini daha. Aa, tabağım boş! Diğer dördü nerede? |
| Gentle (why) | Hmm, wie viele Fische habe ich? Und wie viele will ich essen? | Hmm, kaç balığım var? Kaç balık yemek istiyorum? |

Note: when the child agrees with KI-tty's mistake, KI-tty does not correct her. KI-tty discovers the
problem herself by counting, out loud, which models how to check an idea.

## B8. Story 8: Socks and shoes

| | DE | TR |
|---|---|---|
| Scene | Miau! Wir gehen nach draussen. Zuerst die Socken, dann die Schuhe. Ich bin eine Katze, ich brauche keine Schuhe. Aber du! | Miyav! Dışarı çıkıyoruz. Önce çoraplar, sonra ayakkabılar. Ben bir kediyim, ayakkabıya ihtiyacım yok. Ama senin var! |
| Scene, second version | Und jetzt andersherum: zuerst die Schuhe, dann die Socken! | Şimdi tersini yapalım: önce ayakkabılar, sonra çoraplar! |
| Do | Zieh dem Kind Socken und Schuhe an. | Çocuğa çorap ve ayakkabı giydir. |
| Question | Schau dir die Füsse an. Ist es gleich oder anders? | Ayaklara bak. Aynı mı, farklı mı? |
| Why a **(correct)** | Die Socken müssen in die Schuhe. Sonst geht es nicht. | Çoraplar ayakkabının içinde olmalı. Yoksa olmaz. |
| Why b | Es ist wie beim Zusammenzählen. Die Reihenfolge ist egal. | Toplamadaki gibi, sıra önemli değil. |
| Why c | Socken über den Schuhen sind wärmer. | Ayakkabının üstündeki çorap daha sıcak tutar. |
| Right | Schnurr! Genau! Socken über den Schuhen sehen lustig aus. Und die Socken werden ganz schmutzig! Hier spielt die Reihenfolge eine Rolle. | Mır mır! Bildin! Ayakkabının üstünde çorap çok komik görünüyor. Hem de çoraplar kirlenir! Burada sıra önemli. |
| Gentle (same or different) | Hmm, schau dir die Füsse genau an. Wo sind die Socken? In den Schuhen oder über den Schuhen? | Hmm, ayaklara iyi bak. Çoraplar nerede? Ayakkabının içinde mi, üstünde mi? |
| Gentle (why) | Hmm, stell dir vor, du gehst so in die Schule. Was ist anders? | Hmm, okula böyle gittiğini düşün. Ne farklı olur? |

## B9. Story 9: Apples and pears in one basket

| | DE | TR |
|---|---|---|
| Scene | Miau! Wir füllen zwei Körbe. Du legst zuerst 4 Äpfel hinein, dann 2 Birnen. | Miyav! İki sepet dolduruyoruz. Sen önce 4 elma koyuyorsun, sonra 2 armut. |
| Scene, second version | Ich lege zuerst 2 Birnen hinein, dann 4 Äpfel. | Ben önce 2 armut koyuyorum, sonra 4 elma. |
| Do | Leg das Obst in deinen Korb. | Meyveleri sepetine koy. |
| Question | Ist in beiden Körben das Gleiche drin? Gleich oder anders? | İki sepette de aynı şeyler mi var? Aynı mı, farklı mı? |
| Why a **(correct)** | Im Korb liegt alles zusammen. Es ist egal, was zuerst hineinkam. | Sepette hepsi bir arada. Hangisinin önce konduğu önemli değil. |
| Why b | Was zuerst hineinkommt, liegt unten. Darum ist es anders. | Önce konan altta kalır. O yüzden farklı. |
| Why c | Birnen sind schwerer. Darum zählen sie doppelt. | Armutlar daha ağır. O yüzden iki kere sayılır. |
| Right | Schnurr! Genau! In beiden Körben sind 4 Äpfel und 2 Birnen. Vielleicht liegen die Birnen oben, vielleicht unten. Aber drin ist das Gleiche. | Mır mır! Bildin! İki sepette de 4 elma ve 2 armut var. Armutlar belki üstte, belki altta. Ama içindekiler aynı. |
| Gentle (same or different) | Hmm, lass uns zusammen zählen. Zuerst die Äpfel: eins, zwei, drei, vier. Dann die Birnen: eins, zwei. Und im anderen Korb? | Hmm, hadi birlikte sayalım. Önce elmalar: bir, iki, üç, dört. Sonra armutlar: bir, iki. Peki öbür sepette? |
| Gentle (why) | Hmm, was ist im Korb, wenn er voll ist? Ist etwas anderes drin? | Hmm, sepet dolunca içinde ne var? Başka bir şey mi var? |

Option b is a good thinking trap: the arrangement *is* different, but the question is about what is in
the basket. The right reaction acknowledges both.

## B10. Story 10: Make your own story

This story is built from templates. `{a}` and `{b}` are the child's two numbers (one to ten), `{c}` the
result. The child picks one object.

**Objects (with the forms the templates need):**

| Object | DE, one | DE, many | TR (always the same after a number) |
|---|---|---|---|
| apple | ein Apfel | Äpfel | elma |
| pear | eine Birne | Birnen | armut |
| fish | ein Fisch | Fische | balık |
| chair | ein Stuhl | Stühle | sandalye |
| egg | ein Ei | Eier | yumurta |
| star | ein Stern | Sterne | yıldız |

Rules for the templates:

- German: for the number 1 use "ein / eine" plus the singular, never the digit. A result of 0 is "keine {Dinge}".
- Turkish: the noun never takes -ler after a number ("4 elma"), see A1.5. A result of 0 is "hiç {şey} kalmaz".
- Turkish "de / da" after a number follows the number's last vowel (vowel harmony): bir de, iki de, üç de, dört de, beş de, **altı da**, yedi de, sekiz de, **dokuz da**, **on da**. Store this as a lookup table.

**Lines**

| | DE | TR |
|---|---|---|
| Scene | Miau! Jetzt bist du dran. Erfinde deine eigene Geschichte! | Miyav! Şimdi sıra sende. Kendi hikâyeni uydur [CHECK]! |
| Pick an object | Was soll in deiner Geschichte vorkommen? Such etwas aus. | Hikâyende ne olsun? Bir şey seç. |
| Pick numbers | Wähle zwei Zahlen von eins bis zehn. | Birden ona kadar iki sayı seç. |
| Pick an action | Was machen wir damit? Zusammenlegen, wegnehmen oder in Reihen aufstellen? | Bunlarla ne yapalım? Bir araya mı koyalım, bir kısmını mı alalım, yoksa sıra sıra mı dizelim? |
| Do | Probier es aus! | Hadi dene! |
| Second version | Und jetzt andersherum. Gibt es einen Unterschied? | Şimdi de tersini deneyelim. Bir fark var mı? |
| Question | Gleich oder anders? | Aynı mı, farklı mı? |

**Reactions, by case**

| Case | DE | TR |
|---|---|---|
| Add (same) | Schnurr! {a} plus {b} gibt {c}. {b} plus {a} gibt auch {c}. Genau wie bei den Äpfeln von Mama und Papa! | Mır mır! {a} artı {b}, {c} eder. {b} artı {a} {de/da} {c} eder. Tıpkı annenin ve babanın elmaları gibi! |
| Rows (same) | Schnurr! {a} Reihen, in jeder Reihe {b}: Das gibt {c}. Gedreht sind es {b} Reihen, in jeder Reihe {a}. Wieder {c}! | Mır mır! {a} sıra, her sırada {b} tane: {c} eder. Çevirince {b} sıra, her sırada {a} tane. Yine {c}! |
| Take away, different numbers | Schnurr! {big} {Dinge}, {small} weg: Es bleiben {diff}. Aber wenn du nur {small} hast, kannst du keine {big} wegnehmen. Hier spielt die Reihenfolge eine Rolle! | Mır mır! {big} {şey} var, {small} tanesini alınca {diff} kalır. Ama sadece {small} tane varsa, {big} tane alamazsın. Burada sıra önemli! |
| Take away, same numbers | Oh, beide Zahlen sind gleich! Dann ist es beide Male gleich. Gut ausgedacht! | Aa, iki sayı da aynı! O zaman ikisinde de aynı. Çok güzel düşündün! |
| Gentle (any case) | Hmm, lass uns zusammen zählen. | Hmm, hadi birlikte sayalım. |

The "same numbers" case is worth keeping: a child who discovers that 4 minus 4 works both ways has
found a real exception, and KI-tty should celebrate it.

**Why options** (show the correct one for the case plus one other):

| | DE | TR |
|---|---|---|
| Correct for add and rows | Es sind die gleichen Dinge, nur in einer anderen Reihenfolge. | Bunlar aynı şeyler, sadece sıraları farklı. |
| Correct for take away | Ich kann nicht mehr wegnehmen, als ich habe. | Elimde olandan fazlasını alamam. |
| Correct for same numbers | Beide Zahlen sind gleich gross. | İki sayı da aynı büyüklükte. |

**Ending**

| | DE | TR |
|---|---|---|
| End | Du hast deine eigene Geschichte erfunden. Du denkst wie eine richtige Forscherin! | Kendi hikâyeni uydurdun. Tıpkı gerçek bir kâşif gibi düşünüyorsun! |

---

# Part C: Language and tone guide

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

| Avoid | DE | TR | Why |
|---|---|---|---|
| Judgement | falsch, Fehler, leider, schlecht | yanlış, hata, maalesef, kötü | Principle 4: no "wrong" messages |
| Harsh no | "Nein!" as a reaction | "Hayır!" as a reaction | Fine inside an answer option, never as KI-tty's reaction |
| "Easy" | Das ist doch einfach! | Bu çok kolay! | Makes a child who found it hard feel bad |
| Pressure | schnell, beeil dich | çabuk, hızlı ol, acele et | No timers, no hurry |
| Competition | Punkte, gewinnen, verlieren, Test | puan, kazandın, kaybettin, sınav | No scores |
| Obedience praise | brav | aferin (sparingly) | "brav" is for dogs; "aferin" sounds like a teacher grading. Prefer "Bildin!" or praise for the looking |
| Cleverness praise | schlau, klug, gescheit, Genie | akıllı, zeki, dahi | Children praised for being clever start avoiding hard tasks (Mueller and Dweck). Praise the looking, the strategy and the trying. Owner decision 2026-12-04 |
| Baby talk | Häschen, Mäuschen as address | yavrum, bebeğim as address | She is 8; KI-tty is a friend, not a parent |
| Character | ß | missing ç, ğ, ı, ö, ş, ü | Spec rule; a Turkish word without its letters is a different word (sıra / sira) |
| Idioms that do not cross | "Da steppt der Bär" | "Pabucu dama atıldı" | Both texts should carry the same meaning |

## C6. Spelling and formatting

- **German:** Swiss Standard spelling, "ss" for every ß (gross, heisst, weiss, Füsse, draussen,
  Strasse). Quotation marks on screen, if needed, are Swiss « », but avoid quotation marks in narrated
  text altogether.
- **Turkish:** TDK spelling with all Turkish letters and circumflexes where TDK uses them (hikâye,
  kâşif). Apostrophes only after proper nouns (İsviçre'de, KI-tty'nin), not after "anne" and "baba".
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
