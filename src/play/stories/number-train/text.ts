// Story "number-train" (P03 Der Zahlenzug im Tunnel): every line is a DRAFT for the owner; the Turkish needs a native
// reader. Lines that repeat another story's text word for word share its recording (the voice index maps by text).
import type { Bi } from "../../kit/types.ts";

export const T = {
  title: { de: "Der Zahlenzug im Tunnel", tr: "Tüneldeki sayı treni" }, // NEW
  board: {
    label: { de: "Zahlenzug", tr: "Sayı treni" }, // NEW
  },
  intro: {
    line: { de: "Miau! Ein langer Zug fährt aus dem Tunnel. Auf jedem Wagen steht eine Zahl. Das Ende ist noch im Tunnel. Finden wir heraus, welche Zahlen dort stehen!", tr: "Miyav! Uzun bir tren tünelden çıkıyor. Her vagonda bir sayı yazıyor. Trenin sonu hâlâ tünelde. Oradaki sayıları bulalım mı?" }, // NEW
    help: { de: "Das ist der Zahlenzug. Klick auf Los geht's, dann schauen wir die Wagen an.", tr: "Bu, sayı treni. Hadi başlayalım'a tıkla, sonra vagonlara bakarız." }, // NEW
  },
  any: {
    pickHint: { de: "Klick auf eine Zahl.", tr: "Bir sayıya tıkla." }, // NEW
    gapHint: { de: "Tipp zwischen zwei Wagen.", tr: "İki vagonun arasına dokun." }, // NEW
    next: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
  },
  jumps: {
    watch: { de: "Schau zu! Ich tippe zwischen Wagen 1 und Wagen 2. Von 2 auf 7 ist der Sprung plus 5.", tr: "İzle! Birinci ve ikinci vagonun arasına dokunuyorum. İkiden yediye sıçrama artı 5." }, // NEW
    ask: { de: "Jetzt du! Wie gross ist der Sprung von 7 auf 12? Klick auf eine Zahl.", tr: "Şimdi sen! Yediden on ikiye sıçrama ne kadar? Bir sayıya tıkla." }, // NEW
    askHelp: { de: "Schau auf die zwei Wagen mit 7 und 12. Wie viel kommt von 7 bis 12 dazu? Klick auf diese Zahl.", tr: "Üstünde 7 ve 12 yazan iki vagona bak. Yediden on ikiye ne kadar eklenir? O sayıya tıkla." }, // NEW
    gentle: { de: "Hmm, zählen wir von 7 bis 12 zusammen.", tr: "Hmm, yediden on ikiye birlikte sayalım." }, // NEW
    right: { de: "Schnurr! Plus 5. Prüf jetzt die anderen Sprünge: Tipp zwischen die Wagen.", tr: "Mır mır! Artı 5. Şimdi öbür sıçramaları kontrol et: Vagonların arasına dokun." }, // NEW
    gapHelp: { de: "Über den Wagen sind Stellen zum Tippen. Tipp auf eine Stelle, die noch leer ist. Dann siehst du den Sprung.", tr: "Vagonların üstünde dokunacak yerler var. Henüz boş olan bir yere dokun. Sonra sıçramayı görürsün." }, // NEW
    see: { de: "Jeder Sprung ist plus 5. Zwischen Nachbarn ist der Sprung immer gleich.", tr: "Her sıçrama artı 5. Komşu vagonlar arasında sıçrama hep aynı." }, // NEW
    sign: { de: "Sprung: +5", tr: "Sıçrama: +5" }, // NEW
  },
  snow: {
    one: { de: "Ein anderer Zug. Auf Wagen 4 liegt Schnee. Welche Zahl steht darunter? Schau zuerst auf die Sprünge.", tr: "Başka bir tren. Dördüncü vagonun üstü karla kaplı. Altında hangi sayı var? Önce sıçramalara bak." }, // NEW
    tapHint: { de: "Tipp auf den Wagen mit Schnee.", tr: "Karlı vagona dokun." }, // NEW
    help: { de: "Schau auf zwei Nachbarn, die du lesen kannst. So gross ist jeder Sprung. Zähl vom Wagen vor dem Schnee so weit weiter und klick auf diese Zahl.", tr: "Okuyabildiğin iki komşu vagona bak. Her sıçrama o kadar büyük. Kardan önceki vagondan o kadar ileri say ve o sayıya tıkla." }, // NEW
    right1: { de: "Schnurr! 17. Der Schnee fällt herunter.", tr: "Mır mır! 17. Kar aşağı düşüyor." }, // NEW
    gentle1: { de: "Hmm, schau auf den Sprung von 5 auf 9. Gleich gross geht es weiter.", tr: "Hmm, beşten dokuza sıçramaya bak. Hep aynı büyüklükte devam ediyor." }, // NEW
    two: { de: "Jetzt liegt Schnee auf zwei Wagen. Von 7 bis 16 sind es drei gleiche Sprünge. Welche Zahl hat Wagen 3?", tr: "Şimdi iki vagonun üstünde kar var. Yediden on altıya üç eşit sıçrama var. Üçüncü vagonda hangi sayı var?" }, // NEW
    twoNext: { de: "Und Wagen 4?", tr: "Peki dördüncü vagon?" }, // NEW
    gentle2: { de: "Hmm, schau auf den Sprung von 4 auf 7. Jeder Sprung ist gleich gross.", tr: "Hmm, dörtten yediye sıçramaya bak. Her sıçrama aynı büyüklükte." }, // NEW
    see: { de: "Drei gleiche Sprünge von 7 bis 16: 10, 13, 16. Immer plus 3.", tr: "Yediden on altıya üç eşit sıçrama: 10, 13, 16. Hep artı 3." }, // NEW
  },
  claim: {
    line: { de: "Wagen 20 ist noch im Tunnel. Das ist ganz leicht: 20 mal der Sprung. 20 mal 5 ist 100. Wagen 20 hat die 100! Stimmt doch, oder?", tr: "Yirminci vagon hâlâ tünelde. Bu çok kolay: 20 kere sıçrama. 20 kere 5, 100 eder. Yirminci vagonda 100 yazıyor! Sence doğru mu?" }, // NEW
    yes: { de: "Ja, die 100", tr: "Evet, 100" }, // NEW
    no: { de: "Nein, eine andere Zahl", tr: "Hayır, başka bir sayı" }, // NEW // neg-ok: answer to KI-tty's claim
    hint: { de: "Stimmt das? Klick auf deine Antwort.", tr: "Doğru mu? Cevabına tıkla." }, // NEW
    help: { de: "Ich sage: Wagen 20 hat 20 mal den Sprung, also 100. Was meinst du? Klick auf eine Antwort. Dann prüfen wir meine Regel bei einem Wagen, den wir sehen.", tr: "Diyorum ki: Yirminci vagonda 20 kere sıçrama var, yani 100. Sen ne dersin? Bir cevaba tıkla. Sonra kuralımı gördüğümüz bir vagonda kontrol ederiz." }, // NEW
    checkYes: { de: "Prüfen wir meine Regel bei Wagen 2. Nach meiner Regel hat Wagen 2 die 10, denn 2 mal 5 ist 10. Tipp auf Wagen 2.", tr: "Kuralımı ikinci vagonda kontrol edelim. O zaman ikinci vagonda 2 kere 5, yani 10 yazmalı. İkinci vagona dokun." }, // NEW
    checkNo: { de: "Eine andere Zahl? Prüfen wir meine Regel bei Wagen 2. Nach meiner Regel hat Wagen 2 die 10, denn 2 mal 5 ist 10. Tipp auf Wagen 2.", tr: "Başka bir sayı mı? Kuralımı ikinci vagonda kontrol edelim. O zaman ikinci vagonda 2 kere 5, yani 10 yazmalı. İkinci vagona dokun." }, // NEW
    tapHint: { de: "Tipp auf Wagen 2.", tr: "İkinci vagona dokun." }, // NEW
    tapHelp: { de: "Wagen 2 steht gleich hinter Wagen 1. Tipp ihn an, dann vergleichen wir seine Zahl mit meiner Regel.", tr: "İkinci vagon, birinci vagonun hemen arkasında. Ona dokun, sonra sayısını kuralımla karşılaştırırız." }, // NEW
    oops: { de: "Wagen 2 hat die 7. Meine Regel sagt 10. Da habe ich mich vertan!", tr: "İkinci vagonda 7 yazıyor. Benim kuralım 10 diyor. Yanılmışım!" }, // NEW
    youRight: { de: "Du hattest recht. Gut, dass du es geprüft hast!", tr: "Haklıymışsın. İyi ki kontrol ettin!" }, // NEW
    weBoth: { de: "Wir haben es beide geglaubt. Gut, dass wir es geprüft haben!", tr: "İkimiz de öyle sandık. İyi ki kontrol ettik!" }, // NEW
    fix: { de: "Der Zug fängt bei der 2 an. Wagen 1 hat schon die 2, dann kommen die Sprünge dazu.", tr: "Tren ikiden başlıyor. Birinci vagonda 2 var, sonra sıçramalar ekleniyor." }, // NEW
  },
  tunnel: {
    count: { de: "Wie viele Sprünge sind es von Wagen 1 bis Wagen 4? Tipp jeden Sprung dazwischen an.", tr: "Birinci vagondan dördüncü vagona kaç sıçrama var? Aradaki her sıçramaya dokun." }, // NEW
    countHelp: { de: "Die Stellen zwischen Wagen 1 und Wagen 4 leuchten. Tipp jede an, dann zählen wir die Sprünge.", tr: "Birinci ve dördüncü vagon arasındaki yerler parlıyor. Her birine dokun, sonra sıçramaları sayarız." }, // NEW
    three: { de: "Drei Sprünge für vier Wagen. Wagen 1 ist der Start.", tr: "Dört vagon için üç sıçrama. Birinci vagon başlangıç." }, // NEW
    gapsAsk: { de: "Und von Wagen 1 bis Wagen 20? Wie viele Sprünge sind das?", tr: "Peki birinci vagondan yirminci vagona? Kaç sıçrama eder?" }, // NEW
    gapsHelp: { de: "Unten siehst du alle 20 Wagen. Bei vier Wagen waren es drei Sprünge. Zähl so für 20 Wagen und klick auf die Zahl.", tr: "Aşağıda yirmi vagonun hepsini görüyorsun. Dört vagonda üç sıçrama vardı. Yirmi vagon için de böyle say ve sayıya tıkla." }, // NEW
    gapsRight: { de: "Schnurr! 19 Sprünge. Immer einer weniger als Wagen.", tr: "Mır mır! 19 sıçrama. Vagon sayısından hep bir eksik." }, // NEW
    gapsGentle: { de: "Hmm, bei vier Wagen waren es drei Sprünge. Wie ist es bei 20 Wagen?", tr: "Hmm, dört vagonda üç sıçrama vardı. Yirmi vagonda kaç olur?" }, // NEW
    farAsk: { de: "Wagen 20 ist also die 2 und 19 Fünfersprünge. Welche Zahl hat Wagen 20?", tr: "Yani yirminci vagon: 2 ve 19 kere artı 5. Yirminci vagonda hangi sayı var?" }, // NEW
    farHelp: { de: "Wagen 1 hat die 2. Dazu kommen 19 Fünfersprünge. Zehn Sprünge sind 50, neun Sprünge sind 45. Klick auf deine Zahl.", tr: "Birinci vagonda 2 var. Üstüne 19 kere 5 eklenir. On sıçrama 50 eder, dokuz sıçrama 45 eder. Sayına tıkla." }, // NEW
    farRight: { de: "Schnurr! 97. Schau, der Zug fährt aus dem Tunnel.", tr: "Mır mır! 97. Bak, tren tünelden çıkıyor." }, // NEW
    gentle100: { de: "Hmm, 100 wären 20 Sprünge von der 0 aus. Unser Zug fängt bei der 2 an und macht 19 Sprünge.", tr: "Hmm, 100, sıfırdan 20 sıçrama olurdu. Bizim tren ikiden başlıyor ve 19 kere sıçrıyor." }, // NEW
    gentle95: { de: "Hmm, 95 sind die 19 Sprünge. Dazu kommt die 2 von Wagen 1.", tr: "Hmm, 95, 19 sıçramanın toplamı. Birinci vagondaki 2 de eklenir." }, // NEW
    gentle102: { de: "Hmm, 102 sind 20 Sprünge ab der 2. Bis Wagen 20 sind es 19 Sprünge.", tr: "Hmm, 102, ikiden sonra 20 sıçrama eder. Yirminci vagona kadar 19 sıçrama var." }, // NEW
    gentle92: { de: "Hmm, 92 sind die 2 und 18 Sprünge. Bis Wagen 20 sind es 19 Sprünge.", tr: "Hmm, 92, ikiden sonra 18 sıçrama eder. Yirminci vagona kadar 19 sıçrama var." }, // NEW
    see: { de: "Wagen 20 hat die 97: die Startzahl und 19 Sprünge.", tr: "Yirminci vagonda 97 yazıyor: başlangıç sayısı ve 19 sıçrama." }, // NEW
  },
  why: {
    lead: { de: "Wagen 20 ist die 2 und 19 Sprünge.", tr: "Yirminci vagon: 2 ve 19 sıçrama." }, // NEW
    a: { de: "Weil von Wagen 1 bis 20 nur 19 Sprünge sind.", tr: "Çünkü ilk vagondan yirminciye 19 sıçrama var." }, // NEW
    b: { de: "Weil 20 Wagen auch genau 20 Sprünge machen.", tr: "Çünkü 20 vagon da tam 20 kere sıçrar." }, // NEW
    c: { de: "Weil im Tunnel noch genau 19 Wagen sind.", tr: "Çünkü tünelin içinde tam 19 vagon daha var." }, // NEW
    hint: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
    help: { de: "Schau dir die drei Karten an. Warum rechnen wir die 2 und 19 Sprünge? Klick auf den Grund.", tr: "Üç karta bak. Neden 2 ve 19 sıçrama hesaplıyoruz? Sebebin kartına tıkla." }, // NEW
    gentleB: { de: "Hmm, vier Wagen hatten drei Sprünge. Zähl unten noch einmal nach.", tr: "Hmm, dört vagonda üç sıçrama vardı. Aşağıda bir daha say." }, // NEW
    gentleC: { de: "Hmm, wir zählen die Sprünge ab Wagen 1, auch die vor dem Tunnel. Schau unten auf die Sprünge.", tr: "Hmm, sıçramaları birinci vagondan sayıyoruz, tünelin dışındakileri de. Aşağıdaki sıçramalara bak." }, // NEW
    once: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
    right: { de: "Schnurr! Wagen 1 ist der Start. Jeder weitere Wagen bringt einen Sprung. Bis Wagen 20 sind das 19.", tr: "Mır mır! Birinci vagon başlangıç. Sonraki her vagon bir sıçrama getirir. Yirminci vagona kadar bu 19 eder." }, // NEW
  },
  idea: {
    idea: { de: "Bei einem Zug mit gleichen Sprüngen findest du jeden Wagen: Nimm die Startzahl und zähl die Sprünge dazu.", tr: "Eşit sıçramalı bir trende her vagonu bulursun: Başlangıç sayısını al ve sıçramaları ekle." }, // NEW
    idea2: { de: "Bis Wagen 10 sind es 9 Sprünge, bis Wagen 20 sind es 19 Sprünge. Immer einer weniger als die Wagennummer.", tr: "Onuncu vagona kadar 9 sıçrama, yirminci vagona kadar 19 sıçrama var. Hep vagon numarasından bir eksik." }, // NEW
    useful: { de: "Das hilft dir bei jeder Zahlenfolge mit gleichen Sprüngen.", tr: "Bu, eşit sıçramalı her sayı dizisinde işine yarar." }, // NEW
    card: { de: "Wagen 20: Startzahl und 19 Sprünge", tr: "Vagon 20: başlangıç sayısı ve 19 sıçrama" }, // NEW
    hint: { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." }, // NEW
    help: { de: "Hier siehst du den Zug mit seinen Sprüngen. Schau ihn dir in Ruhe an. Dann klick auf Jetzt üben.", tr: "Burada treni sıçramalarıyla görüyorsun. Ona rahatça bak. Sonra Şimdi dene'ye tıkla." }, // NEW
  },
  practice: {
    scene: { de: "Jetzt du! Neue Züge kommen aus dem Tunnel.", tr: "Şimdi sen! Tünelden yeni trenler çıkıyor." }, // NEW
    farAsk: { de: "Welche Zahl hat der Wagen mit dem Schild? Er ist noch im Tunnel.", tr: "Etiketli vagonda hangi sayı var? O vagon hâlâ tünelde." }, // NEW
    farHelp: { de: "Lies die Startzahl auf Wagen 1 und den Sprung zwischen zwei Nachbarn. Zähl die Sprünge bis zum Schild: einer weniger als die Wagennummer. Rechne zuerst 10 Sprünge, dann den Rest. Klick auf deine Zahl.", tr: "Birinci vagondaki başlangıç sayısını ve iki komşu arasındaki sıçramayı oku. Etikete kadar sıçramaları say: vagon numarasından bir eksik. Önce on sıçramayı hesapla, sonra kalanı. Sayına tıkla." }, // NEW
    snowAsk: { de: "Auf einem Wagen liegt Schnee. Welche Zahl steht darunter?", tr: "Bir vagonun üstünde kar var. Altında hangi sayı var?" }, // NEW
    snowAsk2: { de: "Auf zwei Wagen liegt Schnee. Welche Zahl hat der erste davon?", tr: "İki vagonun üstünde kar var. Birincisinde hangi sayı var?" }, // NEW
    snowNext: { de: "Und der zweite?", tr: "Peki ikincisi?" }, // NEW
    // Steep big may hide three wagons in a row; the script has lines for one and two only.
    snowAsk3: { de: "Auf drei Wagen liegt Schnee. Welche Zahl hat der erste davon?", tr: "Üç vagonun üstünde kar var. Birincisinde hangi sayı var?" }, // NEW
    snowNext3: { de: "Und der dritte?", tr: "Peki üçüncüsü?" }, // NEW
    snowGentle: { de: "Hmm, schau auf zwei Nachbarn, die du lesen kannst. So gross ist jeder Sprung.", tr: "Hmm, okuyabildiğin iki komşu vagona bak. Her sıçrama o kadar büyük." }, // NEW
    right: { de: "Schnurr! Genau diese Zahl.", tr: "Mır mır! Tam bu sayı." }, // NEW
    look: { de: "Hmm, schau: Der Zug ist aus dem Tunnel. Der Wagen mit dem Schild zeigt die Zahl. Jeder goldene Bogen ist der gleiche Sprung.", tr: "Hmm, bak: Tren tünelden çıktı. Etiketli vagon sayıyı gösteriyor. Her altın yay aynı sıçrama." }, // NEW
    kittyRule: { de: "Ich rechne einfach: Wagennummer mal Sprung. Was meinst du?", tr: "Ben kolayca hesaplıyorum: vagon numarası kere sıçrama. Sen ne dersin?" }, // NEW
    kittyOopsWhy: { de: "Dieser Zug startet mit einer anderen Zahl als dem Sprung. Startzahl und Sprünge, so geht es immer.", tr: "Bu tren sıçramadan başka bir sayıyla başlıyor. Başlangıç sayısı ve sıçramalar, hep böyle olur." }, // NEW
    kittyOops: { de: "Oh! Da habe ich mich vertan. Gut, dass du hingeschaut hast!", tr: "Aa! Yanılmışım. İyi ki baktın!" }, // NEW
    kittyGoodWhy: { de: "Hier startet der Zug mit dem Sprung selbst. Dann passt Wagennummer mal Sprung.", tr: "Burada tren sıçramanın kendisiyle başlıyor. O zaman vagon numarası kere sıçrama tutuyor." }, // NEW
    kittyGood: { de: "Diesmal hatte ich recht. Du hast gut geprüft!", tr: "Bu sefer haklıymışım. İyi kontrol ettin!" }, // NEW
    next: { de: "Noch ein Zug? Klick auf Nochmal. Oder probier Steiler.", tr: "Bir tren daha mı? Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  },
  steep: {
    fall: { de: "Bei diesem Zug werden die Zahlen kleiner. Jeder Sprung ist minus.", tr: "Bu trende sayılar küçülüyor. Her sıçrama eksi." }, // NEW
    claim: { de: "Von 2 auf 5 sind es 3. Also kommt immer 3 dazu, und Wagen 6 hat die 17! Stimmt doch, oder?", tr: "İkiden beşe 3 eder. Demek ki hep 3 ekleniyor ve altıncı vagonda 17 yazıyor! Sence doğru mu?" }, // NEW
    claimYes: { de: "Ja, die 17", tr: "Evet, 17" }, // NEW
    claimHelp: { de: "Ich sage: Jeder Sprung ist plus 3, also hat Wagen 6 die 17. Was meinst du? Klick auf eine Antwort. Dann prüfen wir jeden Sprung.", tr: "Diyorum ki: Her sıçrama artı 3, yani altıncı vagonda 17 var. Sen ne dersin? Bir cevaba tıkla. Sonra her sıçramayı kontrol ederiz." }, // NEW
    claimCheck: { de: "Prüfen wir jeden Sprung! Tipp zwischen die Wagen.", tr: "Her sıçramayı kontrol edelim! Vagonların arasına dokun." }, // NEW
    claimOops: { de: "Oh! Die Sprünge werden immer grösser: plus 3, plus 6, plus 12. Wagen 6 hat die 95. Ich habe nur den ersten Sprung angeschaut. Da habe ich mich vertan!", tr: "Aa! Sıçramalar hep büyüyor: artı 3, artı 6, artı 12. Altıncı vagonda 95 yazıyor. Sadece ilk sıçramaya baktım. Yanılmışım!" }, // NEW
    claimFix: { de: "Prüf immer alle Sprünge. Dann weisst du, wie der Zug weitergeht.", tr: "Her zaman bütün sıçramaları kontrol et. Böylece trenin nasıl devam ettiğini bilirsin." }, // NEW
    claimTrueSee: { de: "Jeder Sprung ist plus 3. Wagen 6 hat die 17. Du hast jeden Sprung geprüft!", tr: "Her sıçrama artı 3. Altıncı vagonda 17 yazıyor. Her sıçramayı kontrol ettin!" }, // NEW
  },
} as const satisfies Record<string, unknown>;

/** Aria only. */
export const gapName = (i: number): Bi => ({ de: `Sprung von Wagen ${i} zu Wagen ${i + 1}`, tr: `${i}. vagondan sonraki vagona sıçrama` }); // NEW // num-ok: a wagon number, never a count
/** Aria only: a wagon's number, or that snow lies on it. */
export const wagonName = (k: number, n: number | null): Bi =>
  n === null ? { de: `Wagen ${k}, Schnee`, tr: `${k}. vagon, karlı` } : { de: `Wagen ${k}: ${n}`, tr: `${k}. vagon: ${n}` }; // NEW // num-ok: a wagon number, never a count
/** The tag on the tunnel (screen text): "Wagen 20", no ordinal dot. */
export const tagName = (n: number): Bi => ({ de: `Wagen ${n}`, tr: `Vagon ${n}` }); // NEW // num-ok: a wagon number, never a count
