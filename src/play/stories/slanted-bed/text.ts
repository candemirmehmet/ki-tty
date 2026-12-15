// Story: Opa's slanted bed. Cut a piece off straight up, slide it to the other end, and the bed is a
// rectangle: only the length along the bottom and the height count. A triangle is half of its rectangle.
// Every line is a NEW draft for the owner (ADR-0015).
import type { Bi } from "../../kit/index.ts";
import { count, one, sein } from "../../kit/numbers.ts";

const QUADRAT = { de: ["Quadrat", "Quadrate"], tr: "kare" } as const;
const GANZ = { de: ["ganzes Quadrat", "ganze Quadrate"], tr: "tam kare" } as const;
const REIHE = { de: ["Reihe", "Reihen"], tr: "sıra" } as const;

export const T = {
  title: { de: "Das schiefe Beet", tr: "Eğik tarh" }, // NEW
  intro: {
    de: "Miau! Ich bin bei Opa im Garten. Opa sät Rüebli, und in jedes Quadrat Erde kommt ein Säckli Samen. Er hat zwei Beete: ein gerades und ein schiefes am schrägen Zaun. Wie viele Säckli braucht er? Komm, wir helfen ihm!",
    tr: "Miyav! Dedenin bahçesindeyim. Dede havuç ekiyor, her kare toprağa bir paket tohum gidiyor. İki tarhı var: düz bir tarh ve eğik çitin yanında eğik bir tarh. Kaç paket tohum lazım? Gel, ona yardım edelim!",
  }, // NEW
  helpIntro: { de: "Heute zählen wir Säckli für Opas Beete. Klick auf Los geht's, dann fangen wir an.", tr: "Bugün dedenin tarhları için tohum paketlerini sayıyoruz. Hadi başlayalım'a tıkla, sonra başlıyoruz." }, // NEW

  // The straight bed, counted by rows.
  straight: { de: "Zuerst das gerade Beet. Es hat 3 Reihen mit je 5 Quadraten. Tipp die Reihen an, eine nach der anderen. Ich zähle mit.", tr: "Önce düz tarh. 3 sırası var, her sırada 5 kare. Sıralara tek tek dokun. Ben de sayarım." }, // NEW num-ok: fixed 3 and 5
  hintRow: { de: "Tipp die nächste Reihe an.", tr: "Bir sonraki sıraya dokun." }, // NEW
  helpStraight: { de: "Das gerade Beet hat 3 Reihen. Tipp eine Reihe an: Sie leuchtet, und ich zähle 5 dazu. Dann tipp die nächste Reihe an.", tr: "Düz tarhın 3 sırası var. Bir sıraya dokun: Sıra parlar ve ben 5 eklerim. Sonra bir sonraki sıraya dokun." }, // NEW num-ok: fixed
  rowAgain: { de: "Diese Reihe haben wir schon gezählt. Tipp eine Reihe an, die noch dunkel ist.", tr: "Bu sırayı saydık. Hâlâ koyu olan bir sıraya dokun." }, // NEW
  straightDone: { de: "3 Reihen mit je 5 Quadraten: 15 Säckli für das gerade Beet.", tr: "Her birinde 5 kare olan 3 sıra: düz tarh için 15 paket tohum." }, // NEW num-ok: fixed
  hintNext: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  helpDone: { de: "Fertig, gut gemacht! Schau dir das Beet noch einmal an. Dann klick auf Weiter.", tr: "Bitti, aferin! Tarha bir daha bak. Sonra Devam'a tıkla." }, // NEW

  // KI-tty's claim and the slow way.
  claim: {
    de: "Schau, das schiefe Beet am Zaun! Ich habe die Seiten mit meinen Pfoten gemessen. Das schiefe Beet hat viel längere Seiten, also braucht es mehr Säckli.",
    tr: "Bak, çitin yanındaki eğik tarh! Kenarlarını patilerimle ölçtüm. Eğik tarhın kenarları çok daha uzun, demek ki daha çok paket tohum lazım.",
  }, // NEW: KI-tty's one confident wrong claim
  opaCheck: { de: "Opa lacht: Dann müssten wir mehr Säckli kaufen. Prüf es zuerst! Zähl die Quadrate im schiefen Beet: Tipp jedes ganze Quadrat an.", tr: "Dede gülüyor: O zaman daha çok paket almamız gerekir. Önce kontrol et! Eğik tarhtaki kareleri say: Her tam kareye dokun." }, // NEW
  hintCount: { de: "Tipp ein ganzes Quadrat an.", tr: "Bir tam kareye dokun." }, // NEW
  helpCount: { de: "Im schiefen Beet sind ganze Quadrate, und an den Enden sind kleine Stückli. Tipp jedes ganze Quadrat einmal an. Es bekommt eine Zahl.", tr: "Eğik tarhta tam kareler var, uçlarda da küçük parçalar. Her tam kareye bir kez dokun. Kareye bir sayı gelir." }, // NEW
  partTap: { de: "Das ist ein Stückli von einem Quadrat. Ist das ein ganzes Säckli oder ein halbes? Zähl zuerst die ganzen Quadrate.", tr: "Bu, bir karenin küçük bir parçası. Bir paket mi, yarım paket mi? Önce tam kareleri say." }, // NEW
  countedTap: { de: "Dieses Quadrat hat schon eine Zahl. Tipp ein leeres ganzes Quadrat an.", tr: "Bu karenin zaten bir sayısı var. Boş bir tam kareye dokun." }, // NEW
  stall: { de: "11 ganze Quadrate. Und dazu diese 8 Stückli an den Enden. Wie viele Säckli sind die Stückli zusammen? Das ist knifflig. Opa, hilfst du uns?", tr: "11 tam kare. Bir de uçlarda bu 8 küçük parça. Bu parçalar toplam kaç paket eder? Bu biraz karışık. Dede, bize yardım eder misin?" }, // NEW num-ok: fixed 11 and 8
  btnAskOpa: { de: "Opa fragen", tr: "Dedeye sor" }, // NEW
  hintAskOpa: { de: "Klick auf Opa fragen.", tr: "Dedeye sor'a tıkla." }, // NEW
  helpAskOpa: { de: "Die ganzen Quadrate sind gezählt. Die Stückli an den Enden sind schwierig. Opa hat ein Werkzeug: Klick auf Opa fragen.", tr: "Tam kareler sayıldı. Uçlardaki küçük parçalar zor. Dedenin bir aleti var: Dedeye sor'a tıkla." }, // NEW

  // Opa's scissors: cut, slide, retry.
  cutOffer: {
    de: "Opa bringt seine Schere und sagt: Schneid links ein Stück ab und schieb es ans andere Ende. Wähl die Linie so, dass danach jedes Quadrat ganz ist. Zieh die Schere auf den Knopf einer Linie.",
    tr: "Dede makasını getiriyor ve diyor ki: Soldan bir parça kes ve onu öbür uca kaydır. Çizgiyi öyle seç ki sonra her kare tam olsun. Makası bir çizginin düğmesine sürükle.",
  }, // NEW
  hintCut: { de: "Zieh die Schere auf den Knopf einer Linie.", tr: "Makası bir çizginin düğmesine sürükle." }, // NEW
  helpCut: {
    de: "Durch das Beet gehen Schnittlinien. Unter jeder Linie ist ein runder Knopf. Zieh Opas Schere auf einen Knopf, oder klick die Schere und dann den Knopf. Danach soll jedes Quadrat ganz sein.",
    tr: "Tarhın içinden kesme çizgileri geçiyor. Her çizginin altında yuvarlak bir düğme var. Dedenin makasını bir düğmeye sürükle ya da önce makasa, sonra düğmeye tıkla. Sonra her kare tam olmalı.",
  }, // NEW
  snip: { de: "Schnipp! Jetzt schieb das abgeschnittene Stück ans andere Ende vom Beet.", tr: "Kırt! Şimdi kesilen parçayı tarhın öbür ucuna kaydır." }, // NEW
  hintSlide: { de: "Zieh das Stück ans andere Ende.", tr: "Parçayı öbür uca sürükle." }, // NEW
  helpSlide: { de: "Das abgeschnittene Stück leuchtet. Zieh es nach rechts ans andere Ende vom Beet, oder klick es und dann das Ende. Es rutscht gerade hinüber.", tr: "Kesilen parça parlıyor. Onu sağa, tarhın öbür ucuna sürükle ya da önce parçaya, sonra uca tıkla. Parça dümdüz kayar." }, // NEW
  slantedAgain: { de: "Das Stück passt an den Rand. Aber schau: Das Beet ist wieder schief, und an beiden Enden sind wieder Stückli.", tr: "Parça kenara oturdu. Ama bak: Tarh yine eğik, iki ucunda da yine küçük parçalar var." }, // NEW
  sameShape: { de: "Schau: Das ist wieder das gleiche schiefe Beet, nur weiter rechts. Diese Linie war so schief wie der Zaun.", tr: "Bak: Bu yine aynı eğik tarh, sadece daha sağda. Bu çizgi de çit kadar eğikti." }, // NEW
  btnRetry: { de: "Nochmal schneiden", tr: "Yeniden kes" }, // NEW
  hintRetry: { de: "Klick auf Nochmal schneiden.", tr: "Yeniden kes'e tıkla." }, // NEW
  helpRetry: { de: "Das Beet ist noch schief. Klick auf Nochmal schneiden: Das Stück kommt zurück, und du wählst eine andere Linie.", tr: "Tarh hâlâ eğik. Yeniden kes'e tıkla: Parça geri gelir ve başka bir çizgi seçersin." }, // NEW
  rect: { de: "Ein Rechteck, und jedes Quadrat ist ganz! Tipp die Reihen an, dann zählen wir.", tr: "Bir dikdörtgen, her kare de tam! Sıralara dokun, sonra sayalım." }, // NEW
  helpRows: { de: "Das Beet ist jetzt ein Rechteck. Tipp eine Reihe nach der anderen an. Ich zähle bei jeder Reihe mit.", tr: "Tarh artık bir dikdörtgen. Sıralara tek tek dokun. Her sırada ben de sayarım." }, // NEW
  cutDone: { de: "15 Säckli, genau so viele wie beim geraden Beet. Hmm!", tr: "15 paket tohum, düz tarhtaki kadar. Hmm!" }, // NEW num-ok: fixed

  // The lean: a prediction before the cut.
  lean: {
    de: "Jetzt schiebe ich das Beet noch schiefer. Schau, die schiefen Seiten werden viel länger! Wie viele Säckli braucht es jetzt? Wähl zuerst eine Zahl, dann schneiden wir.",
    tr: "Şimdi tarhı daha da eğiyorum. Bak, eğik kenarlar çok daha uzun oluyor! Şimdi kaç paket tohum lazım? Önce bir sayı seç, sonra keselim.",
  }, // NEW
  hintPick: { de: "Wähl eine Zahl.", tr: "Bir sayı seç." }, // NEW
  helpLean: { de: "Denk an das erste schiefe Beet: Was hat die Schere daraus gemacht? Dann klick auf eine Zahl.", tr: "İlk eğik tarhı düşün: Makas onu neye çevirdi? Sonra bir sayıya tıkla." }, // NEW
  predicted: (x: number): Bi => ({ de: `Du sagst ${x}. Prüfen wir es: Zieh die Schere auf den Knopf einer Linie.`, tr: `${x} dedin. Kontrol edelim: Makası bir çizginin düğmesine sürükle.` }), // NEW num-ok: the number stands alone
  leanRight: { de: "15 Säckli, genau wie du gesagt hast! Das Beet ist viel schiefer und braucht gleich viele Säckli.", tr: "15 paket tohum, tam dediğin gibi! Tarh çok daha eğik ama aynı sayıda paket lazım." }, // NEW num-ok: fixed
  leanOther: (x: number): Bi => ({ de: `Du hast ${x} gesagt. Es sind 15 Säckli. Das Beet ist viel schiefer und braucht gleich viele Säckli wie vorher.`, tr: `${x} demiştin. 15 paket tohum çıktı. Tarh çok daha eğik ama önceki kadar paket lazım.` }), // NEW num-ok: fixed 15

  // Judge the claim, then WHY.
  judgeAsk: { de: "Ich habe gesagt: Das schiefe Beet hat viel längere Seiten, also braucht es mehr Säckli. Schau die drei Beete an. Hatte ich recht?", tr: "Demiştim ki: Eğik tarhın kenarları çok daha uzun, demek ki daha çok paket lazım. Üç tarha bak. Haklı mıydım?" }, // NEW
  btnMore: { de: "Mehr Säckli", tr: "Daha çok paket" }, // NEW
  btnSame: { de: "Gleich viele", tr: "Aynı sayıda" }, // NEW
  hintJudge: { de: "Hatte ich recht? Klick auf deine Antwort.", tr: "Haklı mıydım? Cevabına tıkla." }, // NEW
  helpJudge: { de: "Oben stehen die drei Beete: das gerade, das schiefe und das sehr schiefe. Unter jedem steht, wie viele Säckli es braucht. Klick auf Mehr Säckli oder auf Gleich viele.", tr: "Yukarıda üç tarh var: düz, eğik ve çok eğik. Her birinin altında kaç paket lazım olduğu yazıyor. Daha çok paket'e ya da Aynı sayıda'ya tıkla." }, // NEW
  moreGentle: { de: "Prüfen wir es zusammen. Ich zähle das sehr schiefe Beet nach dem Schnitt, Reihe für Reihe. Vergleich dann die Zahlen.", tr: "Birlikte kontrol edelim. Çok eğik tarhı kesikten sonra sıra sıra sayıyorum. Sonra sayıları karşılaştır." }, // NEW
  sameRight: { de: "Gleich viele! Ich habe mich geirrt.", tr: "Aynı sayıda! Yanılmışım." }, // NEW
  whyA: { de: "Das Stück zieht nur ans andere Ende um, so wird jedes Beet ein Rechteck 5 mal 3.", tr: "Parça sadece öbür uca taşınıyor, böylece her tarh 5'e 3'lük bir dikdörtgen oluyor." }, // NEW num-ok: fixed
  whyB: { de: "Lange schiefe Seiten brauchen mehr Erde, darum braucht das Beet mehr Säckli.", tr: "Uzun eğik kenarlar daha çok toprak ister, bu yüzden tarha daha çok paket lazım." }, // NEW: a wrong reason to judge
  whyC: { de: "Beim Schneiden geht ein Stück Erde verloren, und das Beet wird ein bisschen kleiner.", tr: "Keserken bir parça toprak kayboluyor, bu yüzden tarh biraz daha küçük oluyor." }, // NEW: a wrong reason to judge
  whyGentleB: { de: "Die Seiten sind länger, das stimmt. Die Säckli kommen aber auf die Erde im Beet. Zählen wir die Reihen nach dem Schnitt.", tr: "Kenarlar daha uzun, bu doğru. Ama paketler içerideki toprağa gidiyor. Kesikten sonraki sıraları sayalım." }, // NEW
  whyGentleC: { de: "Schau genau: Das Stück ist ganz ans andere Ende gerutscht, und alle Erde ist noch da. Zählen wir die Reihen.", tr: "Dikkatli bak: Parça bütünüyle öbür uca kaydı ve bütün toprak yerinde. Sıraları sayalım." }, // NEW
  whyRight: { de: "Schnurr! Genau. Für die Säckli zählt, wie lang das Beet unten ist und wie hoch es ist. Die schiefen Seiten dürfen so lang sein, wie sie wollen.", tr: "Mır mır! Aynen öyle. Paketler için tarhın altta ne kadar uzun ve ne kadar yüksek olduğu önemli. Eğik kenarlar istedikleri kadar uzun olabilir." }, // NEW
  hintWhy: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
  helpWhy: { de: "Schau die drei Karten an. Denk an die Schere und an das Stück, das ans andere Ende gerutscht ist. Klick auf den Grund, der für dich stimmt.", tr: "Üç karta bak. Makası ve öbür uca kayan parçayı düşün. Sana göre doğru olan sebebe tıkla." }, // NEW
  pickAgain: { de: "Wähl noch einmal.", tr: "Bir daha seç." }, // NEW

  // The corner bed: a triangle is half of its rectangle.
  corner: {
    de: "Opa hat noch ein Eckbeet in der Ecke vom Zaun. Es ist ein Dreieck, unten 6 Quadrate lang und 4 Reihen hoch. Mama hat zwei Papierkopien davon geschnitten, schon gedreht. Welche Kopie macht mit dem Eckbeet zusammen ein Rechteck? Zieh sie auf das Beet.", // num-ok: fixed 6 and 4
    tr: "Dedenin çitin köşesinde bir de köşe tarhı var. Bir üçgen: altta 6 kare uzunluğunda, 4 sıra yüksekliğinde. Anne kâğıttan onun iki kopyasını kesmiş, ikisi de çevrilmiş. Hangi kopya köşe tarhıyla birlikte bir dikdörtgen yapar? Onu tarhın üstüne sürükle.",
  }, // NEW
  hintCorner: { de: "Zieh eine Kopie auf das Eckbeet.", tr: "Bir kopyayı köşe tarhının üstüne sürükle." }, // NEW
  helpCorner: { de: "Rechts liegen Mamas zwei Kopien vom Eckbeet. Zieh eine auf das Beet. Die passende legt sich an die schräge Seite, und zusammen sind sie ein Rechteck.", tr: "Sağda annenin iki kopyası duruyor. Birini tarhın üstüne sürükle. Uygun olan eğik kenara oturur ve ikisi birlikte bir dikdörtgen olur." }, // NEW
  copyOverlap: { de: "Die zwei liegen zum Teil übereinander, und oben in der Mitte bleibt eine Lücke. Zieh die andere Kopie auf das Beet.", tr: "İkisi kısmen üst üste bindi ve üstte ortada bir boşluk kaldı. Öbür kopyayı tarhın üstüne sürükle." }, // NEW
  copyFits: { de: "Passt genau! Zusammen sind sie ein Rechteck. Tipp die Reihen an, dann zählen wir.", tr: "Tam oturdu! İkisi birlikte bir dikdörtgen. Sıralara dokun, sonra sayalım." }, // NEW
  askHalf: { de: "Das Rechteck hat 24 Quadrate. Wie viele Säckli braucht das Eckbeet allein? Wähl eine Zahl.", tr: "Dikdörtgende 24 kare var. Köşe tarhına tek başına kaç paket tohum lazım? Bir sayı seç." }, // NEW num-ok: fixed 24
  helpHalf: { de: "Das Rechteck ist das Eckbeet und Mamas Kopie zusammen, beide gleich gross. Klick auf die Zahl für das Eckbeet allein.", tr: "Dikdörtgen, köşe tarhı ile annenin kopyası birlikte. İkisi de aynı büyüklükte. Sadece köşe tarhının sayısına tıkla." }, // NEW
  halfRight: { de: "Genau, 12! Die Hälfte von 24. Ein Dreieck braucht die Hälfte von seinem Rechteck.", tr: "Evet, 12! 24'ün yarısı. Bir üçgen, kendi dikdörtgeninin yarısı kadardır." }, // NEW num-ok: fixed

  // Lines for a tempting wrong number.
  wFull: (n: number): Bi => ({ de: `${count(n, QUADRAT).de} hat das ganze Rechteck mit der Kopie. Das Beet ist eine von zwei gleichen Hälften.`, tr: `Kopyayla birlikte bütün dikdörtgende ${count(n, QUADRAT).tr} var. Tarh, iki eşit yarıdan biri.` }), // NEW
  wWhole: (n: number): Bi => ({ de: `Ganze Quadrate gibt es ${n}. Die Stückli am schrägen Rand gehören auch dazu.`, tr: `Tam kare sayısı ${n}. Eğik kenardaki küçük parçalar da sayılır.` }), // NEW num-ok: n stands alone
  wWholeBefore: (n: number): Bi => ({
    de: `Vor dem Schnitt ${one(n, "war", "waren")} es ${count(n, GANZ).de}. Beim Schieben sind die Stückli zu ganzen Quadraten geworden.`,
    tr: `Kesmeden önce ${count(n, GANZ).tr} vardı. Kaydırınca küçük parçalar da tam kare oldu.`,
  }), // NEW
  wSides: (a: number, b: number): Bi => ({ de: `${a} und ${b} zusammen gibt ${a + b}. Das sind die zwei Seiten. Die Säckli kommen auf die Erde im Beet.`, tr: `${a} ile ${b}, ${a + b} eder. Bunlar iki kenar. Paketler içerideki toprağa gider.` }), // NEW num-ok: numbers stand alone
  wBox: (n: number): Bi => ({ de: `${n}: So gross ist das ganze Feld um das Beet herum, mit den leeren Ecken. Das Beet ist kleiner.`, tr: `${n}: Tarhın çevresindeki bütün alan bu kadar, boş köşeleriyle birlikte. Tarh daha küçük.` }), // NEW num-ok: n stands alone
  wColMore: { de: "Das ist eine Spalte zu viel. Zähl noch einmal, wie lang das Rechteck unten ist.", tr: "Bu, bir sütun fazla. Dikdörtgenin altta kaç kare olduğunu bir daha say." }, // NEW
  wColLess: { de: "Das ist eine Spalte zu wenig. Zähl noch einmal, wie lang das Rechteck unten ist.", tr: "Bu, bir sütun eksik. Dikdörtgenin altta kaç kare olduğunu bir daha say." }, // NEW
  wRowFew: { de: "Das ist eine Reihe zu wenig. Schau, wie viele Reihen das Rechteck hat.", tr: "Bu, bir sıra eksik. Dikdörtgenin kaç sırası olduğuna bak." }, // NEW
  wRowMany: { de: "Das ist eine Reihe zu viel. Schau, wie viele Reihen das Rechteck hat.", tr: "Bu, bir sıra fazla. Dikdörtgenin kaç sırası olduğuna bak." }, // NEW
  wEveryPiece: { de: "Da ist jedes Stückli als ganzes Quadrat gezählt. Ein Stückli ist nur ein Teil von einem Quadrat.", tr: "Burada her küçük parça tam kare sayılmış. Bir parça, bir karenin sadece bir kısmı." }, // NEW
  wPartsLess: (h: number): Bi => ({ de: `Das ${sein(h)} ${count(h, QUADRAT).de} zu wenig. Zähl alle Teile noch einmal zusammen.`, tr: `Bu sayıda ${count(h, QUADRAT).tr} eksik. Bütün parçaları bir daha topla.` }), // NEW
  wPartsMore: (h: number): Bi => ({ de: `Das ${sein(h)} ${count(h, QUADRAT).de} zu viel. Zähl alle Teile noch einmal zusammen.`, tr: `Bu sayıda ${count(h, QUADRAT).tr} fazla. Bütün parçaları bir daha topla.` }), // NEW
  wHalfRowLess: { de: "Das ist die Hälfte von einem Rechteck mit einer Reihe zu wenig. Zähl die Reihen vom ganzen Rechteck.", tr: "Bu, bir sırası eksik dikdörtgenin yarısı. Bütün dikdörtgenin sıralarını say." }, // NEW
  wHalfColLess: { de: "Das ist die Hälfte von einem Rechteck mit einer Spalte zu wenig. Zähl, wie lang das ganze Rechteck unten ist.", tr: "Bu, bir sütunu eksik dikdörtgenin yarısı. Bütün dikdörtgenin altta kaç kare olduğunu say." }, // NEW
  wRowLess: { de: "Das ist das Rechteck mit einer Reihe weniger. Das Beet ist eine von zwei gleichen Hälften.", tr: "Bu, bir sırası eksik dikdörtgen. Tarh, iki eşit yarıdan biri." }, // NEW
  wRectOnly: { de: "Das ist nur das Rechteck. Das Eckbeet daneben braucht auch Säckli.", tr: "Bu sadece dikdörtgen. Yanındaki köşe tarhına da paket lazım." }, // NEW
  right: (n: number): Bi => ({ de: `Genau, ${n}!`, tr: `Evet, ${n}!` }), // NEW num-ok: n stands alone

  // The idea and the examples.
  idea: {
    de: "Das merken wir uns: Ein schiefes Beet schneidest du gerade nach oben und schiebst das Stück ans andere Ende. Dann ist es ein Rechteck. Es zählt, wie lang es unten ist und wie hoch. Und ein Dreieck braucht die Hälfte von seinem Rechteck.",
    tr: "Bunu aklımızda tutalım: Eğik bir tarhı dümdüz yukarı doğru kesip parçayı öbür uca kaydırırsın. O zaman bir dikdörtgen olur. Önemli olan, altta ne kadar uzun ve ne kadar yüksek olduğu. Bir üçgen de kendi dikdörtgeninin yarısı kadardır.",
  }, // NEW
  useful: {
    de: "Das brauchst du oft: beim Plättli legen im Bad, beim Stoff schneiden, beim Malen einer schrägen Dachwand. Schiefe Formen machst du so zu Rechtecken, die du zählen kannst.",
    tr: "Bu çok işine yarar: banyoya fayans döşerken, kumaş keserken, eğik bir çatı duvarını boyarken. Eğik şekilleri böyle sayabileceğin dikdörtgenlere çevirirsin.",
  }, // NEW
  exMore: { de: "Noch eins", tr: "Bir örnek daha" }, // NEW
  backIdea: { de: "Zurück zum Trick", tr: "Numaraya geri dön" }, // NEW
  hintIdea: { de: "Klick auf Noch eins oder Jetzt üben.", tr: "Bir örnek daha'ya ya da Şimdi dene'ye tıkla." }, // NEW
  hintPractise: { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." }, // NEW
  helpIdea: {
    de: "Du kennst jetzt den Trick: gerade nach oben schneiden, schieben, dann zählen, wie lang und wie hoch. Klick auf Noch eins, dann rechnen wir mit Mama, Papa und Opa. Oder klick auf Jetzt üben.",
    tr: "Artık numarayı biliyorsun: dümdüz yukarı kes, kaydır, sonra ne kadar uzun ve ne kadar yüksek olduğunu say. Bir örnek daha'ya tıkla, anneyle, babayla ve dedeyle hesaplayalım. Ya da Şimdi dene'ye tıkla.",
  }, // NEW
  exMama: { de: "Mama schneidet ein schiefes Stück Stoff für ein Kissen zu. Unten ist es 7 Quadrate lang und 2 Reihen hoch. Wie viele Quadrate Stoff sind das? Wähl eine Zahl.", tr: "Anne bir yastık için eğik bir kumaş parçası kesiyor. Altta 7 kare uzunluğunda ve 2 sıra yüksekliğinde. Bu kaç kare kumaş eder? Bir sayı seç." }, // NEW num-ok: fixed
  exPapa: { de: "Papa malt im Estrich eine schräge Wand an. Sie ist ein Dreieck, unten 8 Quadrate lang und 5 Reihen hoch. Wie viele Quadrate malt Papa? Wähl eine Zahl.", tr: "Baba tavan arasında eğik bir duvarı boyuyor. Duvar bir üçgen: altta 8 kare uzunluğunda, 5 sıra yüksekliğinde. Baba kaç kare boyar? Bir sayı seç." }, // NEW num-ok: fixed
  exOpa: { de: "Opa legt einen schiefen Gartenweg aus Plättli. Unten ist er 9 Plättli lang und 2 Reihen hoch. Wie viele Plättli braucht Opa? Wähl eine Zahl.", tr: "Dede kare taşlardan eğik bir bahçe yolu döşüyor. Altta 9 taş uzunluğunda ve 2 sıra yüksekliğinde. Dedeye kaç taş lazım? Bir sayı seç." }, // NEW num-ok: fixed
  exHelp: { de: "Schau, wie lang die Form unten ist und wie hoch sie ist. Denk an Opas Schere. Dann klick auf eine Zahl.", tr: "Şeklin altta ne kadar uzun ve ne kadar yüksek olduğuna bak. Dedenin makasını düşün. Sonra bir sayıya tıkla." }, // NEW
  exHelpTri: { de: "Schau, wie lang die Wand unten ist und wie hoch sie ist. Denk an Mamas Kopie: Zusammen sind sie ein Rechteck. Dann klick auf eine Zahl.", tr: "Duvarın altta ne kadar uzun ve ne kadar yüksek olduğuna bak. Annenin kopyasını düşün: İkisi birlikte bir dikdörtgen. Sonra bir sayıya tıkla." }, // NEW
  exColLess: (b: number): Bi => ({ de: `Das ist eine Spalte zu wenig. Schau, das Rechteck ist unten ${count(b, QUADRAT).de} lang.`, tr: `Bu, bir sütun eksik. Bak, dikdörtgen altta ${count(b, QUADRAT).tr} uzunluğunda.` }), // NEW
  exColMore: (b: number): Bi => ({ de: `Das ist eine Spalte zu viel. Schau, das Rechteck ist unten ${count(b, QUADRAT).de} lang.`, tr: `Bu, bir sütun fazla. Bak, dikdörtgen altta ${count(b, QUADRAT).tr} uzunluğunda.` }), // NEW
  exShown: (n: number): Bi => ({ de: `Geschnitten, geschoben, gezählt: Es ${sein(n)} ${count(n, QUADRAT).de}.`, tr: `Kestik, kaydırdık, saydık: ${count(n, QUADRAT).tr}.` }), // NEW
  exShownTri: (full: number, n: number): Bi => ({ de: `Das Rechteck hat ${count(full, QUADRAT).de}, die Wand ist die Hälfte: ${count(n, QUADRAT).de}.`, tr: `Dikdörtgende ${count(full, QUADRAT).tr} var, duvar bunun yarısı: ${count(n, QUADRAT).tr}.` }), // NEW
  helpExDone: { de: "Fertig, gut gemacht! Jetzt kannst du selbst üben: Klick auf Jetzt üben.", tr: "Bitti, aferin! Şimdi kendin deneyebilirsin: Şimdi dene'ye tıkla." }, // NEW

  // Practice.
  pPar: { de: "Ein neues schiefes Beet. Zieh die Schere auf die Linie, die ein Rechteck macht. Dann schieb das Stück.", tr: "Yeni bir eğik tarh. Makası dikdörtgen yapan çizgiye sürükle. Sonra parçayı kaydır." }, // NEW
  helpPPar: { de: "Wähl die Schnittlinie, die gerade nach oben geht. Zieh die Schere auf ihren Knopf. Dann schieb das Stück ans andere Ende.", tr: "Dümdüz yukarı giden kesme çizgisini seç. Makası onun düğmesine sürükle. Sonra parçayı öbür uca kaydır." }, // NEW
  pCount: { de: "Wie viele Säckli braucht das Beet? Wähl eine Zahl.", tr: "Bu tarha kaç paket tohum lazım? Bir sayı seç." }, // NEW
  helpPCount: { de: "Das Beet ist jetzt ein Rechteck. Schau, wie viele Quadrate unten sind und wie viele Reihen. Dann klick auf eine Zahl.", tr: "Tarh artık bir dikdörtgen. Altta kaç kare ve kaç sıra olduğuna bak. Sonra bir sayıya tıkla." }, // NEW
  pTri: { de: "Ein Eckbeet! Zieh Mamas Kopie, die passt, auf das Beet.", tr: "Bir köşe tarhı! Annenin uygun kopyasını tarhın üstüne sürükle." }, // NEW
  helpPTri: { de: "Rechts liegen zwei Kopien. Die passende legt sich an die schräge Seite, und zusammen sind sie ein Rechteck. Zieh sie auf das Beet.", tr: "Sağda iki kopya var. Uygun olan eğik kenara oturur ve ikisi birlikte bir dikdörtgen olur. Onu tarhın üstüne sürükle." }, // NEW
  pTriCount: { de: "Wie viele Säckli braucht das Eckbeet? Wähl eine Zahl.", tr: "Köşe tarhına kaç paket tohum lazım? Bir sayı seç." }, // NEW
  helpPTriCount: { de: "Das Rechteck ist das Eckbeet und die Kopie zusammen. Zähl das Rechteck, dann nimm die Hälfte. Klick auf eine Zahl.", tr: "Dikdörtgen, köşe tarhı ile kopya birlikte. Dikdörtgeni say, sonra yarısını al. Bir sayıya tıkla." }, // NEW
  pApex: { de: "Ein dreieckiges Beet, die Spitze ist oben. Schneid es in zwei Eckbeete: Zieh die Schere auf den Knopf einer Linie.", tr: "Üçgen bir tarh, tepesi yukarıda. Onu iki köşe tarhına böl: Makası bir çizginin düğmesine sürükle." }, // NEW
  pTrap: { de: "Ein Beet mit einer schrägen Seite. Schneid es in ein Rechteck und ein Eckbeet: Zieh die Schere auf den Knopf einer Linie.", tr: "Bir kenarı eğik bir tarh. Onu bir dikdörtgene ve bir köşe tarhına böl: Makası bir çizginin düğmesine sürükle." }, // NEW
  helpPSteep: { de: "Ein Eckbeet hat eine Ecke wie ein Blatt Papier. Wähl die Linie, die gerade nach oben geht, und zieh die Schere auf ihren Knopf.", tr: "Köşe tarhının kâğıt köşesi gibi bir köşesi var. Dümdüz yukarı giden çizgiyi seç ve makası onun düğmesine sürükle." }, // NEW
  pSlantPieces: { de: "Schau: Ein Stück hat nur schiefe Ecken. Ein Eckbeet braucht eine Ecke wie ein Blatt Papier. Klick auf Nochmal schneiden.", tr: "Bak: Bir parçanın bütün köşeleri eğik. Köşe tarhının kâğıt köşesi gibi bir köşesi olur. Yeniden kes'e tıkla." }, // NEW
  pCopies: { de: "Schnipp! Schau: An jedes Eckbeet lege ich seine Kopie.", tr: "Kırt! Bak: Her köşe tarhının yanına kendi kopyasını koyuyorum." }, // NEW
  pSteepCount: { de: "Wie viele Säckli braucht das ganze Beet? Wähl eine Zahl.", tr: "Bütün tarha kaç paket tohum lazım? Bir sayı seç." }, // NEW
  helpPSteepCount: { de: "Jedes Eckbeet ist die Hälfte von seinem gestrichelten Rechteck. Zähl alle Teile zusammen. Dann klick auf eine Zahl.", tr: "Her köşe tarhı, kesik çizgili dikdörtgeninin yarısı. Bütün parçaları topla. Sonra bir sayıya tıkla." }, // NEW
  pNextDo: { de: "Noch eine Runde? Klick auf Nochmal. Oder klick auf Steiler.", tr: "Bir tur daha? Bir daha'ya tıkla. Ya da Daha zor'a tıkla." }, // NEW
  hintPDone: { de: "Klick auf Nochmal oder Steiler.", tr: "Bir daha'ya ya da Daha zor'a tıkla." }, // NEW

  // For screen readers.
  ariaScissors: { de: "Opas Schere", tr: "Dedenin makası" }, // NEW
  ariaLine: (straight: boolean): Bi => (straight ? { de: "Schnittlinie, gerade nach oben", tr: "Kesme çizgisi, dümdüz yukarı" } : { de: "Schnittlinie, schräg", tr: "Kesme çizgisi, eğik" }), // NEW
  ariaPiece: { de: "Abgeschnittenes Stück", tr: "Kesilen parça" }, // NEW
  ariaEnd: { de: "Anderes Ende vom Beet", tr: "Tarhın öbür ucu" }, // NEW
  ariaCopy: (i: number): Bi => ({ de: `Mamas Kopie ${i}`, tr: `Annenin ${i}. kopyası` }), // NEW num-ok: a label number
  ariaBed: (b: number, h: number): Bi => ({ de: `Beet, unten ${count(b, QUADRAT).de} lang, ${count(h, REIHE).de} hoch`, tr: `Tarh, altta ${b} kare, ${h} sıra` }), // NEW
  ariaRow: (i: number): Bi => ({ de: `Reihe ${i}`, tr: `${i}. sıra` }), // NEW num-ok: ordinal label
  ariaCell: { de: "Ganzes Quadrat", tr: "Tam kare" }, // NEW
  ariaPart: { de: "Stückli von einem Quadrat", tr: "Bir karenin küçük parçası" }, // NEW
} as const;
