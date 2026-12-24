// Story "times-board" (P01 Einmaleins-Strassen): every line is a DRAFT for the owner (ADR-0015); the Turkish needs a
// native reader. Key paths follow the script ids (p01.<step>.<name> is T.<step>.<name>), so the voice cue ids match.
import type { Bi } from "../../kit/types.ts";

export const T = {
  title: { de: "Einmaleins-Strassen", tr: "Yüzlük tabloda çarpım yolları" }, // NEW
  board: {
    label: { de: "Hundertertafel", tr: "Yüzlük tablo" }, // NEW
  },
  // State words in a cell's name (aria only, never spoken by KI-tty).
  cell: {
    painted: { de: "bunt", tr: "boyalı" }, // NEW
    dots: { de: "hellblau mit Punkten", tr: "açık mavi ve noktalı" }, // NEW
    rim: { de: "mit Rand", tr: "kenarlı" }, // NEW
  },
  // Steep B's row sign: "bunt: Sechserreihe / gesucht: Viererreihe".
  sign: {
    painted: { de: "bunt", tr: "renkli" }, // NEW
    sought: { de: "gesucht", tr: "aranan" }, // NEW
  },
  intro: {
    line: { de: "Miau! Oma hat eine Hundertertafel und Farbstifte. Sie will die Viererreihe malen. Zuerst üben wir mit anderen Reihen, malst du mit?", tr: "Miyav! Babaannenin yüzlük tablosu ve boya kalemleri var. Dörder saymayı boyamak istiyor. Önce başka saymalarla deneyelim, sen de boyar mısın?" }, // NEW
    help: { de: "Das ist Omas Hundertertafel mit den Zahlen von 1 bis 100. Klick auf Los geht's, dann malen wir.", tr: "Bu, babaannenin yüzlük tablosu. Üstünde birden yüze kadar sayılar var. Hadi başlayalım'a tıkla, sonra boyarız." }, // NEW
  },
  any: {
    predictHint: { de: "Tipp ein Feld in der letzten Zeile an.", tr: "En alt satırdan bir kareye dokun." }, // NEW
    predictRight: { de: "Schnurr! Genau dort kommt sie an. Klick auf Fertig malen.", tr: "Mır mır! Tam oraya varıyoruz. Hepsini boya'ya tıkla." }, // NEW
    fillBtn: { de: "Fertig malen", tr: "Hepsini boya" }, // NEW
    fillHint: { de: "Klick auf Fertig malen.", tr: "Hepsini boya'ya tıkla." }, // NEW
    next: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  },
  two: {
    watch: { de: "Schau zu! Ich hüpfe immer 2 weiter. Das ist die Zweierreihe: 2, 4, 6. Jedes Feld, auf dem ich lande, male ich an.", tr: "İzle! Hep 2 ileri zıplıyorum. Buna ikişer sayma denir: 2, 4, 6. Konduğum her kareyi boyuyorum." }, // NEW
    do: { de: "Jetzt du! Hüpf weiter bis 20. Tipp jedes Feld an, auf dem du landest.", tr: "Şimdi sen! Yirmiye kadar zıpla. Konduğun her kareye dokun." }, // NEW
    hint: { de: "Tipp das nächste Feld an: immer 2 weiter.", tr: "Sıradaki kareye dokun: hep 2 ileri." }, // NEW
    help: { de: "Die bunten Felder sind schon gemalt. Zähl vom letzten bunten Feld 2 weiter und tipp dort. So geht es bis 20.", tr: "Renkli kareler boyandı. Son renkli kareden 2 say ve oraya dokun. Yirmiye kadar böyle devam et." }, // NEW
    gentle: { de: "Hmm, zählen wir zusammen. Vom letzten bunten Feld: eins, zwei.", tr: "Hmm, hadi birlikte sayalım. Son renkli kareden: bir, iki." }, // NEW
    predict: { de: "Zwei Zeilen sind bunt. Wo kommt die Zweierreihe ganz unten an? Tipp ein Feld in der letzten Zeile.", tr: "İki satır renklendi. İkişer sayınca en alt satırda nereye varırız? En alt satırdan bir kareye dokun." }, // NEW
    predictHelp: { de: "Oben sind zwei Zeilen bunt. Die Zweierreihe hüpft weiter bis ganz unten. Wo landet sie in der letzten Zeile? Tipp dort ein Feld an.", tr: "Üstte iki satır renkli. İkişer sayma en alta kadar devam ediyor. En alt satırda nereye konar? Oradan bir kareye dokun." }, // NEW
    predictGentle: { de: "Hmm, schau, wo die bunten Felder in den zwei Zeilen stehen. Wo geht es ganz unten weiter?", tr: "Hmm, iki satırdaki renkli karelere bak. En altta nerede devam eder?" }, // NEW
    see: { de: "Schau! Gerade Strassen von ganz oben bis ganz unten. Die Zweierreihe malt fünf Strassen.", tr: "Bak! Yukarıdan en aşağıya düz yollar. İkişer sayınca beş yol çıkıyor." }, // NEW
  },
  five: {
    do: { de: "Jetzt die Fünferreihe. Diesmal hüpfst du allein, immer 5 weiter. Fang bei der 5 an. Tipp jedes Feld an, auf dem du landest, bis 30.", tr: "Şimdi beşer sayalım. Bu sefer sen zıpla, hep 5 ileri. Beşten başla. Otuza kadar konduğun her kareye dokun." }, // NEW
    hint: { de: "Tipp das nächste Feld an: immer 5 weiter.", tr: "Sıradaki kareye dokun: hep 5 ileri." }, // NEW
    help: { de: "Fang bei der 5 an. Von jedem bunten Feld zählst du 5 weiter und tippst dort. So geht es bis 30.", tr: "Beşten başla. Her renkli kareden 5 say ve oraya dokun. Otuza kadar böyle devam et." }, // NEW
    gentleStart: { de: "Hmm, die Fünferreihe fängt bei der 5 an. Such die 5.", tr: "Hmm, beşer saymaya beşten başlıyoruz. Beşi bul." }, // NEW
    gentle: { de: "Hmm, zählen wir zusammen. Vom letzten bunten Feld: eins, zwei, drei, vier, fünf.", tr: "Hmm, hadi birlikte sayalım. Son renkli kareden: bir, iki, üç, dört, beş." }, // NEW
    predict: { de: "Wo kommt die Fünferreihe ganz unten an? Tipp ein Feld in der letzten Zeile.", tr: "Beşer sayınca en alt satırda nereye varırız? En alt satırdan bir kareye dokun." }, // NEW
    predictHelp: { de: "Oben sind drei Zeilen bunt. Die Fünferreihe hüpft weiter bis ganz unten. Wo landet sie in der letzten Zeile? Tipp dort ein Feld an.", tr: "Üstte üç satır renkli. Beşer sayma en alta kadar devam ediyor. En alt satırda nereye konar? Oradan bir kareye dokun." }, // NEW
    predictGentle: { de: "Hmm, fang bei einem bunten Feld an. Fahr mit dem Finger gerade nach unten. Wo kommst du an?", tr: "Hmm, parmağını renkli bir kareden dümdüz aşağı kaydır. Nereye varıyorsun?" }, // NEW
    see: { de: "Zwei gerade Strassen! Auf der einen enden die Zahlen mit 5. Auf der anderen enden sie mit 0.", tr: "İki düz yol! Birindeki sayılar 5 ile bitiyor, öbüründekiler 0 ile." }, // NEW
    ten: { de: "Und die Zehnerreihe? Schau zu! Sie fährt ganz rechts hinunter, auf der Strasse mit der 0.", tr: "Peki onar sayınca? İzle! En sağdan aşağı iniyor, 0 ile biten yoldan." }, // NEW
  },
  nine: {
    watch: { de: "Jetzt die Neunerreihe. Schau zu, ich fange an: 9, dann 18.", tr: "Şimdi dokuzar sayalım. İzle, ben başlıyorum: 9, sonra 18." }, // NEW
    do: { de: "Jetzt du! Hüpf immer 9 weiter, bis 45. Tipp jedes Feld an, auf dem du landest.", tr: "Şimdi sen! Hep 9 ileri zıpla, kırk beşe kadar. Konduğun her kareye dokun." }, // NEW
    hint: { de: "Tipp das nächste Feld an: immer 9 weiter.", tr: "Sıradaki kareye dokun: hep 9 ileri." }, // NEW
    help: { de: "Vom letzten bunten Feld zählst du 9 weiter und tippst dort. Schau auch, wo die bunten Felder liegen. Vielleicht siehst du einen Weg.", tr: "Son renkli kareden 9 say ve oraya dokun. Renkli karelerin yerine de bak. Belki bir yol görürsün." }, // NEW
    gentle: { de: "Hmm, zählen wir die neun Felder zusammen.", tr: "Hmm, dokuz kareyi birlikte sayalım." }, // NEW
    askWay: { de: "Schau, wo die bunten Felder liegen. Wie kommst du mit einem Blick 9 weiter?", tr: "Renkli karelerin yerine bak. Tek bakışta 9 ileriye nasıl gidersin?" }, // NEW
    wayLeft: { de: "Eine Zeile hinunter, ein Feld nach links", tr: "Bir satır aşağı, bir kare sola" }, // NEW
    wayRight: { de: "Eine Zeile hinunter, ein Feld nach rechts", tr: "Bir satır aşağı, bir kare sağa" }, // NEW
    wayTwo: { de: "Zwei Zeilen hinunter, gerade nach unten", tr: "İki satır aşağı, dümdüz" }, // NEW
    wayHint: { de: "Wie kommst du 9 weiter? Klick auf ein Bild.", tr: "9 ileriye nasıl gidersin? Bir resme tıkla." }, // NEW
    wayHelp: { de: "Schau von der 18 zur 27, dann zur 36. Wohin geht der Weg auf der Tafel? Klick auf das Bild, das passt.", tr: "On sekizden yirmi yediye, yirmi yediden otuz altıya bak. Yol tabloda nereye gidiyor? Uygun resme tıkla." }, // NEW
    wayRightAns: { de: "Schnurr! Eine Zeile hinunter sind 10. Eins zurück macht 9. So entsteht eine schräge Strasse!", tr: "Mır mır! Bir satır aşağı 10 eder. Bir geri gelince 9 olur. Böylece eğik bir yol çıkıyor!" }, // NEW
    wayGentle: { de: "Hmm, fahr mit dem Finger von der 18 zur 27. Wohin geht es?", tr: "Hmm, parmağınla on sekizden yirmi yediye git. Yol nereye gidiyor?" }, // NEW
    digits: { de: "Lies die Zahlen der Neunerreihe. Die Zehner werden grösser: 0, 1, 2, 3. Und die Einer?", tr: "Dokuzar sayınca çıkan sayıları oku. Onlar basamağı büyüyor: 0, 1, 2, 3. Peki birler basamağı?" }, // NEW
    onesDown: { de: "Sie werden kleiner", tr: "Birler küçülüyor" }, // NEW
    onesUp: { de: "Sie werden grösser", tr: "Birler büyüyor" }, // NEW
    onesHint: { de: "Was machen die Einer? Klick auf deine Antwort.", tr: "Birler ne yapıyor? Cevabına tıkla." }, // NEW
    onesHelp: { de: "Auf dem Streifen stehen die Zahlen der Neunerreihe. Lies nur die Einer, eine nach der anderen. Klick auf die Antwort, die passt.", tr: "Şeritte dokuzar saymanın sayıları var. Sadece birleri sırayla oku. Uygun cevaba tıkla." }, // NEW
    onesRight: { de: "Genau! 9, 8, 7, 6. Die Zehner werden grösser, die Einer kleiner.", tr: "Bildin! 9, 8, 7, 6. Onlar basamağı büyüyor, birler küçülüyor." }, // NEW
    onesGentle: { de: "Hmm, lies nur die Einer: 9, 8, 7. Werden sie grösser oder kleiner?", tr: "Hmm, sadece birlere bak: 9, 8, 7. Büyüyor mu, küçülüyor mu?" }, // NEW
    ninety: { de: "Und die 90 steht ganz rechts. Dort fängt eine neue schräge Strasse an: 90, 99.", tr: "90 da en sağda duruyor. Orada yeni bir eğik yol başlıyor: 90, 99." }, // NEW
  },
  four: {
    claim: { de: "Miau! Jetzt malt Oma die Viererreihe. Ich weiss schon, wie sie aussieht: gerade Strassen von oben bis unten, wie bei der Zweierreihe. Stimmt doch, oder?", tr: "Miyav! Şimdi babaanne dörder saymayı boyuyor. Neye benzeyeceğini biliyorum: ikişer saymadaki gibi düz yollar, yukarıdan aşağıya. Sence doğru mu?" }, // NEW
    yes: { de: "Ja, wie die Zweierreihe", tr: "Evet, ikişerdeki gibi" }, // NEW
    no: { de: "Nein, ein anderes Bild", tr: "Hayır, başka bir resim" }, // NEW // neg-ok: answer to KI-tty's claim
    hint: { de: "Stimmt das? Klick auf deine Antwort.", tr: "Doğru mu? Cevabına tıkla." }, // NEW
    help: { de: "Ich sage: Die Viererreihe macht gerade Strassen wie die Zweierreihe. Was meinst du? Klick auf eine Antwort. Dann malen wir und prüfen.", tr: "Diyorum ki: Dörder sayınca da ikişerdeki gibi düz yollar çıkıyor. Sen ne dersin? Bir cevaba tıkla. Sonra boyayıp kontrol ederiz." }, // NEW
    checkYes: { de: "Prüfen wir es! Hüpf in Viererschritten bis 40 und tipp jedes Feld an, auf dem du landest.", tr: "Hadi kontrol edelim! Dörder zıpla, kırka kadar konduğun her kareye dokun." }, // NEW
    checkNo: { de: "Ein anderes Bild? Prüfen wir es! Hüpf in Viererschritten bis 40 und tipp jedes Feld an, auf dem du landest.", tr: "Başka bir resim mi? Hadi kontrol edelim! Dörder zıpla, kırka kadar konduğun her kareye dokun." }, // NEW
    tapHint: { de: "Tipp das nächste Feld an: immer 4 weiter.", tr: "Sıradaki kareye dokun: hep 4 ileri." }, // NEW
    tapHelp: { de: "Fang bei der 4 an. Von jedem bunten Feld zählst du 4 weiter und tippst dort. So geht es bis 40.", tr: "Dörtten başla. Her renkli kareden 4 say ve oraya dokun. Kırka kadar böyle devam et." }, // NEW
    gentleStart: { de: "Hmm, die Viererreihe fängt bei der 4 an. Such die 4.", tr: "Hmm, dörder saymaya dörtten başlıyoruz. Dördü bul." }, // NEW
    gentle: { de: "Hmm, zählen wir zusammen. Vom letzten bunten Feld: eins, zwei, drei, vier.", tr: "Hmm, hadi birlikte sayalım. Son renkli kareden: bir, iki, üç, dört." }, // NEW
    oops: { de: "Oh! Schau: die 4, die 14, die 24. Die 14 bleibt weiss, meine Strassen haben Lücken. Da habe ich mich vertan!", tr: "Aa! Bak: 4, 14, 24. On dört beyaz kalıyor, yollarımda boşluk var. Yanılmışım!" }, // NEW
    youRight: { de: "Du hattest recht. Gut, dass du es geprüft hast!", tr: "Haklıymışsın. İyi ki kontrol ettin!" }, // NEW
    weBoth: { de: "Wir haben es beide geglaubt. Gut, dass wir es geprüft haben!", tr: "İkimiz de öyle sandık. İyi ki kontrol ettik!" }, // NEW
    picture: { de: "Die Viererreihe malt ihr eigenes Bild: ein Muster wie ein Schachbrett, mit Lücken.", tr: "Dörder sayınca kendi resmi çıkıyor: dama tahtası gibi boşluklu bir desen." }, // NEW
  },
  both: {
    look: { de: "Jetzt male ich die Zweierreihe dazu, hellblau mit Punkten. Schau genau: Wo liegen die Felder der Viererreihe?", tr: "Şimdi ikişer saymayı da açık mavi ve noktalı boyuyorum. İyi bak: Dörder saymanın kareleri nerede?" }, // NEW
    judge: { de: "Liegt jedes Feld der Viererreihe auch auf einer hellblauen Strasse?", tr: "Dörder saymanın her karesi açık mavi bir yolda mı?" }, // NEW
    judgeYes: { de: "Ja, jedes", tr: "Evet, hepsi" }, // NEW
    judgeNo: { de: "Nein, nur manche", tr: "Hayır, bazıları" }, // NEW // neg-ok: answer to the question
    judgeHint: { de: "Liegt jedes Feld auf einer hellblauen Strasse? Klick auf deine Antwort.", tr: "Her kare açık mavi bir yolda mı? Cevabına tıkla." }, // NEW
    judgeHelp: { de: "Hellblau mit Punkten ist die Zweierreihe. Schau auf jedes kräftige Feld der Viererreihe. Liegt es auf einer hellblauen Strasse? Klick auf deine Antwort.", tr: "Açık mavi ve noktalı olan ikişer sayma. Dörder saymanın her koyu karesine bak. Açık mavi bir yolda mı? Cevabına tıkla." }, // NEW
    judgeRight: { de: "Genau! Jedes Feld der Viererreihe liegt auf einer hellblauen Strasse.", tr: "Bildin! Dörder saymanın her karesi açık mavi bir yolda." }, // NEW
    judgeLook: { de: "Hmm, schau, wie sie leuchten: Jedes Feld der Viererreihe liegt auf einer hellblauen Strasse.", tr: "Hmm, parlayan karelere bak: Dörder saymanın her karesi açık mavi bir yolda." }, // NEW
    ask: { de: "Die Zweierreihe hat noch mehr Felder. Tipp eines an, das nur hellblau mit Punkten ist.", tr: "İkişer saymada daha çok kare var. Sadece açık mavi ve noktalı olan bir kareye dokun." }, // NEW
    hint: { de: "Tipp ein Feld an, das nur hellblau mit Punkten ist.", tr: "Sadece açık mavi ve noktalı olan bir kareye dokun." }, // NEW
    help: { de: "Hellblau mit Punkten ist die Zweierreihe, kräftig die Viererreihe. Manche Felder haben beides. Such eines, das nur hellblau mit Punkten ist, und tipp es an.", tr: "Açık mavi ve noktalı olan ikişer sayma, koyu renk dörder sayma. Bazı karelerde ikisi de var. Sadece açık mavi ve noktalı olan birini bul ve ona dokun." }, // NEW
    right: { de: "Genau! Dieses Feld ist nur in der Zweierreihe. Die Viererreihe hüpft darüber.", tr: "Bildin! Bu kare sadece ikişer saymada var. Dörder sayınca üstünden atlıyoruz." }, // NEW
    gentle: { de: "Hmm, dieses Feld hat beides. Such ein Feld, das nur hellblau mit Punkten ist.", tr: "Hmm, bu karede ikisi de var. Sadece açık mavi ve noktalı olan bir kare ara." }, // NEW
    gentleWhite: { de: "Hmm, dieses Feld ist weiss. Such ein hellblaues Feld mit Punkten.", tr: "Hmm, bu kare beyaz. Açık mavi ve noktalı bir kare ara." }, // NEW
    sum: { de: "Jede Zahl der Viererreihe ist auch in der Zweierreihe. Und die Zweierreihe hat noch mehr: 6, 10, 14.", tr: "Dörder sayınca bulduğumuz her sayı, ikişer saymada da var. İkişer saymada daha çoğu var: 6, 10, 14." }, // NEW
  },
  why: {
    a: { de: "Weil ein Viererschritt zwei Zweierschritte sind.", tr: "Çünkü 4 ileri, iki kere 2 ileri demektir." }, // NEW
    b: { de: "Weil 4 eine viel grössere Zahl ist als 2.", tr: "Çünkü 4, ikiden çok daha büyük bir sayıdır." }, // NEW
    c: { de: "Weil die Viererreihe bei der 4 anfängt.", tr: "Çünkü dörder saymaya dörtten başlıyoruz." }, // NEW
    hint: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
    help: { de: "Schau dir die drei Karten an. Warum ist jede Zahl der Viererreihe auch in der Zweierreihe? Klick auf den Grund.", tr: "Üç karta bak. Dörder saymadaki sayılar neden ikişer saymada da var? Sebebin kartına tıkla." }, // NEW
    gentleB: { de: "Hmm, die 9 ist auch viel grösser als 2. Und die 9 bleibt weiss. Schau auf die Sprünge.", tr: "Hmm, 9 da ikiden çok daha büyük. 9 ise beyaz kalıyor. Zıplamalara bak." }, // NEW
    gentleC: { de: "Hmm, die Dreierreihe fängt bei der 3 an. Und die 3 bleibt weiss. Schau auf die Sprünge.", tr: "Hmm, üçer saymaya üçten başlıyoruz. 3 ise beyaz kalıyor. Zıplamalara bak." }, // NEW
    once: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
    right: { de: "Schnurr! Zwei Zweierschritte sind ein Viererschritt. So landet die Viererreihe immer auf der Zweierreihe.", tr: "Mır mır! İki kere 2 zıplamak, bir kere 4 zıplamaktır. Bu yüzden dörder sayınca hep ikişer saymanın karelerine konuyoruz." }, // NEW
  },
  idea: {
    idea: { de: "Jede Reihe malt ihr eigenes Bild. Die Zweier, Fünfer und Zehner machen gerade Strassen. Die Neuner machen eine schräge Strasse.", tr: "Her sayma kendi resmini çiziyor. İkişer, beşer ve onar sayınca düz yollar çıkıyor. Dokuzar sayınca eğik bir yol çıkıyor." }, // NEW
    idea2: { de: "Und jede Zahl der Viererreihe ist auch in der Zweierreihe.", tr: "Dörder saymadaki her sayı, ikişer saymada da var." }, // NEW
    useful: { de: "Das hilft dir: Endet eine Zahl auf 0 oder 5? Dann ist sie in der Fünferreihe. Das siehst du an den Strassen.", tr: "Bu işine yarar: Sayı 0 ya da 5 ile mi bitiyor? O zaman beşer sayınca ona varırız. Bunu yollardan görürsün." }, // NEW
    card: { de: "Endet auf 0 oder 5: Fünferreihe", tr: "0 ya da 5 ile biter: beşer sayma" }, // NEW
    board: {
      2: { de: "Zweierreihe", tr: "İkişer sayma" }, // NEW
      5: { de: "Fünferreihe und Zehnerreihe", tr: "Beşer ve onar sayma" }, // NEW
      9: { de: "Neunerreihe", tr: "Dokuzar sayma" }, // NEW
      4: { de: "Viererreihe und Zweierreihe", tr: "Dörder ve ikişer sayma" }, // NEW
    } as Readonly<Record<2 | 5 | 9 | 4, Bi>>,
    hint: { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." }, // NEW
    help: { de: "Hier sind die Bilder der Reihen. Schau sie dir in Ruhe an. Dann klick auf Jetzt üben.", tr: "Burada saymaların resimleri var. Onlara rahatça bak. Sonra Şimdi dene'ye tıkla." }, // NEW
  },
  practice: {
    scene: { de: "Jetzt du! Ich zeige dir eine Reihe und eine Zahl im Kreis.", tr: "Şimdi sen! Sana bir sayma ve halka içinde bir sayı gösteriyorum." }, // NEW
    ask: {
      2: { de: "Wir hüpfen die Zweierreihe. Landen wir auf der Zahl im Kreis?", tr: "İkişer zıplıyoruz. Halkadaki sayıya konar mıyız?" }, // NEW
      3: { de: "Wir hüpfen die Dreierreihe. Landen wir auf der Zahl im Kreis?", tr: "Üçer zıplıyoruz. Halkadaki sayıya konar mıyız?" }, // NEW
      4: { de: "Wir hüpfen die Viererreihe. Landen wir auf der Zahl im Kreis?", tr: "Dörder zıplıyoruz. Halkadaki sayıya konar mıyız?" }, // NEW
      5: { de: "Wir hüpfen die Fünferreihe. Landen wir auf der Zahl im Kreis?", tr: "Beşer zıplıyoruz. Halkadaki sayıya konar mıyız?" }, // NEW
      6: { de: "Wir hüpfen die Sechserreihe. Landen wir auf der Zahl im Kreis?", tr: "Altışar zıplıyoruz. Halkadaki sayıya konar mıyız?" }, // NEW
      7: { de: "Wir hüpfen die Siebnerreihe. Landen wir auf der Zahl im Kreis?", tr: "Yedişer zıplıyoruz. Halkadaki sayıya konar mıyız?" }, // NEW
      8: { de: "Wir hüpfen die Achterreihe. Landen wir auf der Zahl im Kreis?", tr: "Sekizer zıplıyoruz. Halkadaki sayıya konar mıyız?" }, // NEW
      9: { de: "Wir hüpfen die Neunerreihe. Landen wir auf der Zahl im Kreis?", tr: "Dokuzar zıplıyoruz. Halkadaki sayıya konar mıyız?" }, // NEW
    } as Readonly<Record<number, Bi>>,
    yes: { de: "Ja, landen darauf", tr: "Evet, konarız" }, // NEW
    no: { de: "Nein, hüpfen darüber", tr: "Hayır, atlarız" }, // NEW // neg-ok: answer to the question
    hint: { de: "Landen wir auf der Zahl im Kreis? Klick auf deine Antwort.", tr: "Halkadaki sayıya konar mıyız? Cevabına tıkla." }, // NEW
    help: { de: "Die ersten drei Felder der Reihe sind bunt. Landen wir auf der Zahl im Kreis? Klick auf deine Antwort. Dann malen wir die Reihe fertig.", tr: "Saymanın ilk üç karesi renkli. Halkadaki sayıya konar mıyız? Cevabına tıkla. Sonra saymayı boyayıp bitiririz." }, // NEW
    kittyIn: { de: "Ich glaube, wir landen auf der Zahl im Kreis. Was meinst du?", tr: "Bence halkadaki sayıya konarız. Sen ne dersin?" }, // NEW
    kittyOut: { de: "Ich glaube, wir hüpfen über die Zahl im Kreis. Was meinst du?", tr: "Bence halkadaki sayının üstünden atlarız. Sen ne dersin?" }, // NEW
    rightIn: { de: "Schnurr! Die Reihe landet genau auf der Zahl im Kreis.", tr: "Mır mır! Tam halkadaki sayıya konduk." }, // NEW
    rightOut: { de: "Schnurr! Die Reihe hüpft über die Zahl im Kreis.", tr: "Mır mır! Halkadaki sayının üstünden atladık." }, // NEW
    lookIn: { de: "Hmm, schau: Die Reihe landet auf der Zahl im Kreis. Die Zahl ist in der Reihe.", tr: "Hmm, bak: Halkadaki sayıya konduk. Bu sayı bu saymada var." }, // NEW
    lookOut: { de: "Hmm, schau: Die Reihe hüpft über die Zahl im Kreis. Die Zahl wohnt woanders.", tr: "Hmm, bak: Halkadaki sayının üstünden atladık. Bu sayı başka bir saymada." }, // NEW
    kittyOops: { de: "Oh! Da habe ich mich vertan. Gut, dass du hingeschaut hast!", tr: "Aa! Yanılmışım. İyi ki baktın!" }, // NEW
    kittyGood: { de: "Diesmal hatte ich recht. Du hast gut geprüft!", tr: "Bu sefer haklıymışım. İyi kontrol ettin!" }, // NEW
    next: { de: "Noch eine Zahl? Klick auf Nochmal. Oder probier Steiler.", tr: "Bir sayı daha mı? Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
    rowLabel: {
      2: { de: "Zweierreihe", tr: "İkişer sayma" }, // NEW
      3: { de: "Dreierreihe", tr: "Üçer sayma" }, // NEW
      4: { de: "Viererreihe", tr: "Dörder sayma" }, // NEW
      5: { de: "Fünferreihe", tr: "Beşer sayma" }, // NEW
      6: { de: "Sechserreihe", tr: "Altışar sayma" }, // NEW
      7: { de: "Siebnerreihe", tr: "Yedişer sayma" }, // NEW
      8: { de: "Achterreihe", tr: "Sekizer sayma" }, // NEW
      9: { de: "Neunerreihe", tr: "Dokuzar sayma" }, // NEW
      10: { de: "Zehnerreihe", tr: "Onar sayma" }, // NEW
    } as Readonly<Record<number, Bi>>,
  },
  steep: {
    // Keyed "<painted row>_<sought row>".
    both: {
      "3_2": { de: "Die Dreierreihe ist bunt. Welche Felder sind auch in der Zweierreihe? Tipp drei davon an.", tr: "Üçer sayınca boyadık. Hangi karelere ikişer sayınca da varırız? Üçüne dokun." }, // NEW
      "5_2": { de: "Die Fünferreihe ist bunt. Welche Felder sind auch in der Zweierreihe? Tipp drei davon an.", tr: "Beşer sayınca boyadık. Hangi karelere ikişer sayınca da varırız? Üçüne dokun." }, // NEW
      "7_2": { de: "Die Siebnerreihe ist bunt. Welche Felder sind auch in der Zweierreihe? Tipp drei davon an.", tr: "Yedişer sayınca boyadık. Hangi karelere ikişer sayınca da varırız? Üçüne dokun." }, // NEW
      "9_2": { de: "Die Neunerreihe ist bunt. Welche Felder sind auch in der Zweierreihe? Tipp drei davon an.", tr: "Dokuzar sayınca boyadık. Hangi karelere ikişer sayınca da varırız? Üçüne dokun." }, // NEW
      "4_3": { de: "Die Viererreihe ist bunt. Welche Felder sind auch in der Dreierreihe? Tipp drei davon an.", tr: "Dörder sayınca boyadık. Hangi karelere üçer sayınca da varırız? Üçüne dokun." }, // NEW
      "5_3": { de: "Die Fünferreihe ist bunt. Welche Felder sind auch in der Dreierreihe? Tipp drei davon an.", tr: "Beşer sayınca boyadık. Hangi karelere üçer sayınca da varırız? Üçüne dokun." }, // NEW
      "7_3": { de: "Die Siebnerreihe ist bunt. Welche Felder sind auch in der Dreierreihe? Tipp drei davon an.", tr: "Yedişer sayınca boyadık. Hangi karelere üçer sayınca da varırız? Üçüne dokun." }, // NEW
      "5_4": { de: "Die Fünferreihe ist bunt. Welche Felder sind auch in der Viererreihe? Tipp drei davon an.", tr: "Beşer sayınca boyadık. Hangi karelere dörder sayınca da varırız? Üçüne dokun." }, // NEW
      "6_4": { de: "Die Sechserreihe ist bunt. Welche Felder sind auch in der Viererreihe? Tipp drei davon an.", tr: "Altışar sayınca boyadık. Hangi karelere dörder sayınca da varırız? Üçüne dokun." }, // NEW
      "9_6": { de: "Die Neunerreihe ist bunt. Welche Felder sind auch in der Sechserreihe? Tipp drei davon an.", tr: "Dokuzar sayınca boyadık. Hangi karelere altışar sayınca da varırız? Üçüne dokun." }, // NEW
    } as Readonly<Record<string, Bi>>,
    bothHint: { de: "Tipp ein Feld an, das in beiden Reihen ist.", tr: "İki saymada da olan bir kareye dokun." }, // NEW
    bothHelp: { de: "Die bunten Felder sind die erste Reihe. Hüpf in Gedanken die zweite Reihe. Wo landest du auf einem bunten Feld? Tipp drei solche Felder an.", tr: "Renkli kareler birinci sayma. İkinci saymayı aklından zıpla. Renkli bir kareye konduğun yeri bul. Böyle üç kareye dokun." }, // NEW
    bothGentle: { de: "Hmm, hüpfen wir die zweite Reihe zusammen, bis zu deinem Feld.", tr: "Hmm, ikinci saymayı birlikte zıplayalım, senin karene kadar." }, // NEW
    bothWhite: { de: "Hmm, such ein buntes Feld. Die Zahl ist in beiden Reihen.", tr: "Hmm, renkli bir kare ara. Sayı iki saymada da olmalı." }, // NEW
    next: { de: "Welche Zahl ist als Nächstes in beiden Reihen?", tr: "İki saymada da olan sıradaki sayı hangisi?" }, // NEW
    nextHint: { de: "Welche Zahl kommt als Nächstes? Klick auf deine Antwort.", tr: "Sıradaki sayı hangisi? Cevabına tıkla." }, // NEW
    nextHelp: { de: "Schau, wie weit die drei Zahlen auseinander liegen. Spring noch einmal so weit. Klick auf deine Antwort.", tr: "Üç sayı arasındaki aralığa bak. Bir kere daha o kadar zıpla. Cevabına tıkla." }, // NEW
    nextRight: { de: "Schnurr! Die Felder in beiden Reihen kommen in gleichen Sprüngen.", tr: "Mır mır! İki saymada da olan kareler hep aynı aralıkla geliyor." }, // NEW
    nextGentle: { de: "Hmm, schau die drei Zahlen an. Wie gross ist der Sprung von einer zur nächsten?", tr: "Hmm, üç sayıya bak. Birinden ötekine ne kadar zıplıyoruz?" }, // NEW
    bothSee: { de: "Schau: Wo beide Farben sind, treffen sich die zwei Reihen.", tr: "Bak: İki rengin olduğu yerde iki sayma buluşuyor." }, // NEW
    claim: { de: "Die Viererreihe hat nur gerade Zahlen. Also ist jede gerade Zahl in der Viererreihe: 6, 10, 14! Stimmt doch, oder?", tr: "Dörder sayınca hep çift sayılar çıkıyor. O zaman her çift sayı dörder saymada var: 6, 10, 14! Sence doğru mu?" }, // NEW
    claimTrue: { de: "Jede Zahl der Achterreihe ist auch in der Viererreihe: 8, 16, 24! Stimmt doch, oder?", tr: "Sekizer sayınca çıkan her sayı dörder saymada da var: 8, 16, 24! Sence doğru mu?" }, // NEW
    claimYes: { de: "Ja, jede Zahl", tr: "Evet, her sayı" }, // NEW
    // The same text as both.judgeNo: one recording for both keys.
    claimNo: { de: "Nein, nur manche", tr: "Hayır, bazıları" }, // NEW // neg-ok: answer to KI-tty's claim
    claimHelp: { de: "Ich sage: Jede gerade Zahl ist in der Viererreihe. Was meinst du? Klick auf eine Antwort. Dann prüfen wir es auf der Tafel.", tr: "Diyorum ki: Her çift sayıya dörder sayınca varırız. Sen ne dersin? Bir cevaba tıkla. Sonra tabloda kontrol ederiz." }, // NEW
    claimTrueHelp: { de: "Ich sage: Jede Zahl der Achterreihe ist in der Viererreihe. Was meinst du? Klick auf eine Antwort. Dann prüfen wir es auf der Tafel.", tr: "Diyorum ki: Sekizer saymadaki her sayı dörder saymada da var. Sen ne dersin? Bir cevaba tıkla. Sonra tabloda kontrol ederiz." }, // NEW
    claimCheck: { de: "Prüfen wir es! Tipp auf die 6.", tr: "Hadi kontrol edelim! Altıya dokun." }, // NEW
    claimCheckTrue: { de: "Prüfen wir es! Tipp auf die 8.", tr: "Hadi kontrol edelim! Sekize dokun." }, // NEW
    claimOops: { de: "Die 6 ist gerade, und sie bleibt weiss. Die Viererreihe hüpft von 4 auf 8. Da habe ich mich vertan!", tr: "6 çift bir sayı. Yine de beyaz kalıyor. Dörder sayınca dörtten sekize zıplıyoruz. Yanılmışım!" }, // NEW
    claimFix: { de: "Die geraden Zahlen sind die Zweierreihe. Die Viererreihe ist ein Teil davon.", tr: "Çift sayılar ikişer saymada. Dörder sayma onun bir parçası." }, // NEW
    claimTrueSee: { de: "Die 8 ist bunt. Ein Achterschritt sind zwei Viererschritte.", tr: "8 renkli. 8 ileri, iki kere 4 ileri demektir." }, // NEW
  },
};
