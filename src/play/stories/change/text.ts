// Story "change" (B02 Rückgeld am Kiosk): count up from the price to a round number, then to the note; counting up
// measures the same way as subtracting. Lines from script-B02 draft 2 (phase-2-r1). Every line is a NEW draft without
// a native-speaker review (ADR-0015). Native check needed: yuvarlak sayı (or onluk), yukarı saymak, para üstü tabağı,
// satıcı, çizgi roman, büfe yöntemi, kafadan, kontrol edelim, "Sonra yay zıplar", "buraya zıplandı".
// Spoken lines are literals (voice:cues takes the cue id from the key path); labels with amounts are functions.
import { money, moneyWords } from "../../kit/money-math.ts";
import type { Bi, Lang } from "../../kit/types.ts";

const both = (f: (l: Lang) => string): Bi => ({ de: f("de"), tr: f("tr") });

export type Customer = "papa" | "mama" | "babaanne";

export const T = {
  title: { de: "Rückgeld am Kiosk", tr: "Büfede para üstü" }, // NEW
  intro: {
    line: { de: "Miau! Heute helfe ich Opa an seinem Kiosk am Bahnhof. Die Leute bezahlen oft mit Noten. Dann bekommen sie Rückgeld.", tr: "Miyav! Bugün istasyondaki büfede dedeye yardım ediyorum. İnsanlar çoğu zaman kâğıt parayla ödüyor. Sonra para üstü alıyorlar." }, // NEW
    help: { de: "Heute geben wir am Kiosk Rückgeld. Klick auf Los geht's, dann fangen wir an.", tr: "Bugün büfede para üstü veriyoruz. Hadi başlayalım'a tıkla, sonra başlıyoruz." }, // NEW
  },
  claim: {
    scene: { de: "Papa kauft ein Geschenk für Oma. Es kostet 37 Franken. Papa bezahlt mit einer Fünfzigernote.", tr: "Baba, babaanneye bir dergi alıyor. Dergi 37 lira. Baba 50 liralık kâğıt parayla ödüyor." }, // NEW
    claim: { de: "Das rechne ich im Kopf! 5 minus 3 ist 2, und die 7 bleibt. Papa bekommt 27 Franken zurück. Stimmt doch, oder?", tr: "Bunu kafadan hesaplarım! 5 eksi 3, 2 eder, 7 de kalır. Baba 27 lira para üstü alır. Sence doğru mu?" }, // NEW
    yes: { de: "Ja, 27 Franken", tr: "Evet, 27 lira" }, // NEW
    no: { de: "Nein, es ist anders", tr: "Hayır, farklı" }, // NEW, neg-ok: answer to KI-tty's claim
    hint: { de: "Stimmen 27 Franken? Klick auf Ja oder Nein.", tr: "27 lira doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
    help: { de: "Das Geschenk kostet 37 Franken. Papa gibt 50 Franken. Ich sage: 27 Franken zurück. Du entscheidest: Klick auf eine Antwort.", tr: "Dergi 37 lira. Baba 50 lira veriyor. Ben 27 lira para üstü diyorum. Sen karar ver: Bir cevaba tıkla." }, // NEW
    afterYes: { de: "Prüfen wir es zusammen!", tr: "Hadi birlikte kontrol edelim!" }, // NEW
    afterNo: { de: "Du zweifelst? Prüfen wir es!", tr: "Bir şüphen mi var? Hadi kontrol edelim!" }, // NEW
  },
  test: {
    line: { de: "Opa prüft so: Preis plus Rückgeld gibt genau die Note. Zieh meine 27 Franken auf den Preis.", tr: "Dede şöyle kontrol ediyor: Fiyat artı para üstü, tam kâğıt parayı eder. 27 liramı fiyatın üstüne sürükle." }, // NEW
    hint: { de: "Zieh die 27 Franken auf den Preis.", tr: "27 lirayı fiyatın üstüne sürükle." }, // NEW
    help: { de: "Unten liegen meine 27 Franken. Zieh sie auf das Geschenk bei 37. Oder tipp sie an und dann das Geschenk. Dann springt der Bogen.", tr: "Aşağıda benim 27 liram var. Onu 37'deki derginin üstüne sürükle. Ya da önce paraya, sonra dergiye dokun. Sonra yay zıplar." }, // NEW
    land: { de: "37 plus 27 gibt 64. Papa hat nur 50 Franken gegeben. Oh! Da habe ich mich vertan.", tr: "37 artı 27, 64 eder. Baba sadece 50 lira verdi. Aa! Yanılmışım." }, // NEW
    opa: { de: "Opa zählt das Rückgeld anders. Klick auf Weiter.", tr: "Dede para üstünü başka türlü sayıyor. Devam'a tıkla." }, // NEW
  },
  count: {
    line: { de: "Opa zählt vom Preis aus hoch. Zuerst springt er zu einer runden Zahl. Welche runde Zahl kommt nach 37? Tipp darauf.", tr: "Dede fiyattan yukarı sayıyor. Önce yuvarlak bir sayıya zıplıyor. 37'den sonra hangi yuvarlak sayı geliyor? Ona dokun." }, // NEW
    hint: { de: "Tipp auf die nächste runde Zahl.", tr: "Bir sonraki yuvarlak sayıya dokun." }, // NEW
    help: { de: "Der Preis steht bei 37. Geh auf dem Zahlenstrahl nach rechts. Die erste Zahl mit einer Null am Ende ist die runde Zahl. Tipp darauf.", tr: "Fiyat 37'de duruyor. Sayı doğrusunda sağa doğru git. Sonu sıfır olan ilk sayı yuvarlak sayıdır. Ona dokun." }, // NEW
    notRound: { de: "Hmm, runde Zahlen enden mit einer Null. Schau ein Stück weiter rechts.", tr: "Hmm, yuvarlak sayılar sıfırla biter. Biraz daha sağa bak." }, // NEW
    past: { de: "Hmm, das ist schon hinter der runden Zahl. Schau ein Stück weiter links.", tr: "Hmm, bu yuvarlak sayıyı geçti. Biraz sola bak." }, // NEW
    big: { de: "Ein grosser Sprung bis zur Note! Opa macht zuerst einen kleinen Sprung. Tipp auf die runde Zahl davor.", tr: "Kâğıt paraya kadar büyük bir zıplama! Dede önce küçük bir zıplama yapıyor. Ondan önceki yuvarlak sayıya dokun." }, // NEW
    back: { de: "Hmm, Opa zählt vom Preis nach rechts, nach oben. Tipp rechts von 37.", tr: "Hmm, dede fiyattan sağa, yukarı doğru sayıyor. 37'nin sağına dokun." }, // NEW
    to40: { de: "Genau, die 40! Von 37 bis 40 sind es 3 Franken. Leg 3 Franken in die Rückgeldschale.", tr: "Evet, 40! 37'den 40'a 3 lira var. Para üstü tabağına 3 lira koy." }, // NEW
    hint3: { de: "Leg 3 Franken in die Rückgeldschale.", tr: "Para üstü tabağına 3 lira koy." }, // NEW
    help3: { de: "Oben liegen Münzen und Noten. Zieh Münzen in die Schale, bis es genau 3 Franken sind. Oder tipp eine Münze an und dann die Schale.", tr: "Yukarıda madeni paralar ve kâğıt paralar var. Tabağa para sürükle, tam 3 lira olsun. Ya da önce bir paraya, sonra tabağa dokun." }, // NEW
    jump2: { de: "3 Franken liegen in der Schale. Jetzt springt Opa bis zur Note. Tipp auf Papas Note bei 50.", tr: "Tabakta 3 lira var. Şimdi dede kâğıt paraya kadar zıplıyor. 50'deki kâğıt paraya dokun." }, // NEW
    hintNote: { de: "Tipp auf Papas Note bei 50.", tr: "50'deki kâğıt paraya dokun." }, // NEW
    helpNote: { de: "Die 3 Franken liegen in der Schale. Jetzt springt Opa von 40 bis zur Note. Papas Note steht bei 50. Tipp darauf.", tr: "3 lira tabakta. Şimdi dede 40'tan kâğıt paraya zıplıyor. Babanın kâğıt parası 50'de. Ona dokun." }, // NEW
    toNote: { de: "Hmm, Opa springt von der runden Zahl gleich bis zur Note. Tipp auf die 50.", tr: "Hmm, dede yuvarlak sayıdan doğrudan kâğıt paraya zıplıyor. 50'ye dokun." }, // NEW
    lay10: { de: "Von 40 bis 50 sind es 10 Franken. Leg sie in die Schale.", tr: "40'tan 50'ye 10 lira var. Onları da tabağa koy." }, // NEW
    hint10: { de: "Leg 10 Franken in die Schale.", tr: "Tabağa 10 lira koy." }, // NEW
    help10: { de: "Oben liegen Münzen und Noten. Zieh sie in die Schale, bis es genau 10 Franken sind. Oder tipp ein Stück an und dann die Schale.", tr: "Yukarıda madeni paralar ve kâğıt paralar var. Tabağa sürükle, tam 10 lira olsun. Ya da önce bir paraya, sonra tabağa dokun." }, // NEW
    done: { de: "Opa zählt laut: 37, 40, 50. Papa bekommt 3 und 10 Franken zurück, zusammen 13 Franken.", tr: "Dede yüksek sesle sayıyor: 37, 40, 50. Baba 3 ve 10 lira para üstü alıyor, toplam 13 lira." }, // NEW
  },
  same: {
    line: { de: "Jetzt rechnen wir 50 minus 37. Wir springen von der Note rückwärts bis zum Preis. Tipp zuerst auf die 40, dann auf das Geschenk bei 37.", tr: "Şimdi 50 eksi 37 yapalım. Kâğıt paradan fiyata geri zıplıyoruz. Önce 40'a, sonra 37'deki dergiye dokun." }, // NEW
    hint: { de: "Tipp auf die 40.", tr: "40'a dokun." }, // NEW
    hint37: { de: "Tipp auf das Geschenk bei 37.", tr: "37'deki dergiye dokun." }, // NEW
    help: { de: "Oben sind Opas Sprünge vorwärts. Unten springen wir rückwärts, von 50 bis 37. Zuerst bis zur 40, dann bis zum Geschenk.", tr: "Üstte dedenin ileri zıplamaları var. Altta 50'den 37'ye geri zıplıyoruz. Önce 40'a, sonra dergiye." }, // NEW
    ask: { de: "Schau auf die Bogen oben und unten. Ist das Rückgeld gleich oder anders?", tr: "Üstteki ve alttaki yaylara bak. Para üstü aynı mı, farklı mı?" }, // NEW
    hintAsk: { de: "Gleich oder anders? Klick auf deine Antwort.", tr: "Aynı mı, farklı mı? Cevabına tıkla." }, // NEW
    helpAsk: { de: "Schau auf die Bogen oben und unten. Oben vorwärts von 37 bis 50, unten rückwärts von 50 bis 37. Vergleich die Zahlen auf den Bogen.", tr: "Üstteki ve alttaki yaylara bak. Üstte 37'den 50'ye ileri, altta 50'den 37'ye geri. Yaylardaki sayıları karşılaştır." }, // NEW
    right: { de: "Schnurr! Gleich, beide Male 13 Franken. 50 minus 37 ist 13. Hochzählen und Abziehen messen den gleichen Weg.", tr: "Mır mır! Aynı, ikisinde de 13 lira. 50 eksi 37, 13 eder. Yukarı saymak ve çıkarmak aynı yolu ölçer." }, // NEW
    gentle: { de: "Hmm, zählen wir zusammen. Oben 3 und 10, das sind 13. Unten 10 und 3. Wie viel ist das?", tr: "Hmm, birlikte sayalım. Üstte 3 ve 10, toplam 13. Altta 10 ve 3. Bu kaç eder?" }, // NEW
  },
  why: {
    line: { de: "Hochzählen und Abziehen geben beide 13. Warum ist das so? Klick auf den Grund.", tr: "Yukarı saymak da çıkarmak da 13 veriyor. Peki neden? Sebebe tıkla." }, // NEW
    hint: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
    help: { de: "Lies die drei Karten, jede hat einen Lautsprecher. Klick auf den Grund, warum beide Wege 13 geben.", tr: "Üç kartı oku, her kartın bir hoparlörü var. İki yolun neden 13 verdiğini gösteren sebebe tıkla." }, // NEW
    gentleB: { de: "Hmm, Opa kennt seinen Kiosk gut. Ich komme mit 50 minus 37 auch auf 13. Schau auf die zwei Bogen.", tr: "Hmm, dede büfesini iyi tanıyor. Ben de 50 eksi 37 ile 13 buluyorum. İki yaya bak." }, // NEW
    gentleC: { de: "Hmm, 3 und 10 sind zusammen 13. Runde Zahlen enden mit einer Null. Schau, wo die Bogen beginnen und enden.", tr: "Hmm, 3 ile 10 birlikte 13 eder. Yuvarlak sayılar sıfırla biter. Yayların nerede başlayıp bittiğine bak." }, // NEW
    right: { de: "Schnurr! Vorwärts oder rückwärts, der Weg von 37 bis 50 ist gleich lang.", tr: "Mır mır! İleri ya da geri, 37 ile 50 arasındaki yol aynı uzunlukta." }, // NEW
  },
  // WHY cards at the top level, so text:check can read them for the giveaway rule (K6).
  whyA: { de: "Weil beide den Weg von Preis bis Note messen.", tr: "Çünkü ikisi de fiyatla kâğıt para arasındaki yolu ölçer." }, // NEW
  whyB: { de: "Weil Opa schon sehr lange am Kiosk arbeitet.", tr: "Çünkü dede çok uzun zamandır büfede çalışıyor." }, // NEW
  whyC: { de: "Weil 3 und 10 zusammen eine runde Zahl sind.", tr: "Çünkü 3 ile 10 birlikte yuvarlak bir sayı eder." }, // NEW
  comic: {
    line: { de: "Jetzt kaufe ich mir ein Comicheft. Es kostet 13 Franken 60. Ich bezahle mit einer Zwanzigernote. Du bist die Verkäuferin: Tipp auf den nächsten ganzen Franken.", tr: "Şimdi kendime bir çizgi roman alıyorum. Fiyatı 136 lira. 200 liralık kâğıt parayla ödüyorum. Satıcı sensin: Bir sonraki yuvarlak sayıya dokun." }, // NEW
    hint: { de: "Tipp auf den nächsten ganzen Franken.", tr: "Bir sonraki yuvarlak sayıya dokun." }, // NEW
    help: { de: "Das Comicheft kostet 13 Franken 60. Das liegt zwischen 13 und 14. Der nächste ganze Franken liegt rechts davon. Tipp darauf.", tr: "Çizgi roman 136 lira. Bu, 130 ile 140 arasında. Sonu sıfır olan bir sonraki sayı sağında. Ona dokun." }, // NEW
    left: { de: "Hmm, die 13 liegt links vom Preis. Wir zählen nach rechts, nach oben.", tr: "Hmm, 130 fiyatın solunda. Sağa, yukarı doğru sayıyoruz." }, // NEW
    past: { de: "Hmm, das ist ein Stück zu weit. Welcher ganze Franken kommt gleich nach dem Preis?", tr: "Hmm, bu biraz fazla ileride. Fiyattan hemen sonra gelen yuvarlak sayı hangisi?" }, // NEW
    big: { de: "Ein grosser Sprung! Zuerst ein kleiner Sprung bis zum nächsten ganzen Franken.", tr: "Büyük bir zıplama! Önce bir sonraki yuvarlak sayıya küçük bir zıplama." }, // NEW
    zoom: { de: "Genau, 14 Franken! Schau, ich schaue ganz nah hin. Von 13 Franken 60 bis 14 Franken sind es 40 Rappen. Leg 40 Rappen in die Schale.", tr: "Evet, 140! Bak, yakından bakıyorum. 136'dan 140'a 4 lira var. Tabağa 4 lira koy." }, // NEW
    hint40: { de: "Leg 40 Rappen in die Schale.", tr: "Tabağa 4 lira koy." }, // NEW
    help40: { de: "Oben liegen Münzen. Zieh Münzen in die Schale, bis es genau 40 Rappen sind. Oder tipp eine Münze an und dann die Schale.", tr: "Yukarıda paralar var. Tabağa para sürükle, tam 4 lira olsun. Ya da önce bir paraya, sonra tabağa dokun." }, // NEW
    jump2: { de: "40 Rappen liegen in der Schale. Jetzt springen wir von 14 bis zur Note. Tipp auf die Note bei 20.", tr: "Tabakta 4 lira var. Şimdi 140'tan kâğıt paraya zıplıyoruz. 200'deki kâğıt paraya dokun." }, // NEW
    hintNote: { de: "Tipp auf meine Note bei 20.", tr: "200'deki kâğıt paraya dokun." }, // NEW
    helpNote: { de: "Die 40 Rappen liegen in der Schale. Jetzt springen wir von 14 bis zu meiner Zwanzigernote. Tipp auf die 20.", tr: "4 lira tabakta. Şimdi 140'tan benim 200 liralık kâğıt parama zıplıyoruz. 200'e dokun." }, // NEW
    lay6: { de: "Von 14 bis 20 sind es 6 Franken. Leg 6 Franken in die Schale.", tr: "140'tan 200'e 60 lira var. Tabağa 60 lira koy." }, // NEW
    hint6: { de: "Leg 6 Franken in die Schale.", tr: "Tabağa 60 lira koy." }, // NEW
    help6: { de: "Oben liegen Münzen und Noten. Zieh sie in die Schale, bis es genau 6 Franken sind. Oder tipp ein Stück an und dann die Schale.", tr: "Yukarıda madeni paralar ve kâğıt paralar var. Tabağa sürükle, tam 60 lira olsun. Ya da önce bir paraya, sonra tabağa dokun." }, // NEW
    total: { de: "In der Schale liegen 40 Rappen und 6 Franken. Wie viel Rückgeld ist das zusammen? Tipp auf den Betrag.", tr: "Tabakta 4 lira ve 60 lira var. Para üstü toplam kaç lira? Tutara dokun." }, // NEW
    hintTotal: { de: "Tipp auf das ganze Rückgeld.", tr: "Para üstünün tamamına dokun." }, // NEW
    helpTotal: { de: "Zähl die zwei Sprünge zusammen: 40 Rappen und 6 Franken. Such den Betrag, der beide zeigt.", tr: "İki zıplamayı topla: 4 lira ve 60 lira. İkisini birden gösteren tutarı bul." }, // NEW
    right: { de: "Schnurr! 6 Franken 40 Rückgeld. Preis und Rückgeld geben zusammen genau 20 Franken.", tr: "Mır mır! 64 lira para üstü. Fiyatla para üstü birlikte tam 200 lira eder." }, // NEW
    gentle: { de: "Hmm, schauen wir in die Schale. Da liegen 40 Rappen und 6 Franken. Welcher Betrag zeigt genau das?", tr: "Hmm, tabağa bakalım. Orada 4 lira ve 60 lira var. Hangi tutar tam bunu gösteriyor?" }, // NEW
  },
  idea: {
    idea: { de: "Opas Kiosk-Trick: Zähl vom Preis hoch bis zum nächsten runden Betrag. Dann spring bis zur Note. Alle Sprünge zusammen sind das Rückgeld.", tr: "Dedenin büfe yöntemi: Fiyattan bir sonraki yuvarlak sayıya kadar yukarı say. Sonra kâğıt paraya zıpla. Bütün zıplamalar birlikte para üstüdür." }, // NEW
    same: { de: "Hochzählen gibt immer das Gleiche wie Abziehen. Note minus Preis ist das Rückgeld.", tr: "Yukarı saymak her zaman çıkarmayla aynı sonucu verir. Kâğıt para eksi fiyat, para üstüdür." }, // NEW
    useful: { de: "Das hilft dir am Kiosk: Du prüfst dein Rückgeld im Kopf. Und bei jeder Minusrechnung darfst du hochzählen.", tr: "Bu büfede işine yarar: Para üstünü kafadan kontrol edersin. Her çıkarma işleminde de yukarı sayabilirsin." }, // NEW
    hint: { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." }, // NEW
    help: { de: "Du kennst jetzt Opas Trick: hochzählen bis zur runden Zahl, dann bis zur Note. Klick auf Jetzt üben.", tr: "Artık dedenin yöntemini biliyorsun: Yuvarlak sayıya kadar yukarı say, sonra kâğıt paraya kadar. Şimdi dene'ye tıkla." }, // NEW
  },
  // Script `common.*`: next and hintNext are one text, so one key (said as the line and shown as the Hint).
  shared: {
    next: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
    tooMuch: { de: "Hmm, das ist mehr als der Sprung. Nimm ein kleineres Stück.", tr: "Hmm, bu zıplamadan fazla. Daha küçük bir para al." }, // NEW
    looked: { de: "Du hast genau hingeschaut!", tr: "Çok iyi baktın!" }, // NEW
  },
  practice: {
    scene: { de: "Neue Kundschaft am Kiosk! Schau auf das Preisschild und die Note. Tipp auf die nächste runde Zahl.", tr: "Büfeye yeni müşteri geldi! Etikete ve kâğıt paraya bak. Bir sonraki yuvarlak sayıya dokun." }, // NEW
    hint: { de: "Tipp auf die nächste runde Zahl.", tr: "Bir sonraki yuvarlak sayıya dokun." }, // NEW
    help: { de: "Der Preis hängt am Einkauf, die Note liegt am Ende. Spring zuerst zur nächsten runden Zahl, dann weiter bis zur Note. Tipp auf die Zahlen.", tr: "Fiyat alışverişin üstünde, kâğıt para sonda. Önce bir sonraki yuvarlak sayıya, sonra kâğıt paraya kadar zıpla. Sayılara dokun." }, // NEW
    next: { de: "Gut gesprungen! Wohin jetzt? Tipp auf die nächste runde Zahl.", tr: "Güzel zıpladın! Şimdi nereye? Bir sonraki yuvarlak sayıya dokun." }, // NEW
    nextNote: { de: "Gut gesprungen! Jetzt springst du bis zur Note. Tipp auf die Note.", tr: "Güzel zıpladın! Şimdi kâğıt paraya kadar zıpla. Kâğıt paraya dokun." }, // NEW
    hintNote: { de: "Tipp auf die Note.", tr: "Kâğıt paraya dokun." }, // NEW
    back: { de: "Hmm, wir zählen nach rechts, nach oben. Tipp rechts vom letzten Bogen.", tr: "Hmm, sağa, yukarı doğru sayıyoruz. Son yayın sağına dokun." }, // NEW
    big: { de: "Ein grosser Sprung bis zur Note! Zuerst springst du ein kleines Stück. Tipp auf die nächste runde Zahl.", tr: "Kâğıt paraya kadar büyük bir zıplama! Önce küçük bir zıplama yap. Bir sonraki yuvarlak sayıya dokun." }, // NEW
    total: { de: "Alle Sprünge sind da. Wie viel Rückgeld ist das zusammen? Tipp auf den Betrag.", tr: "Bütün zıplamalar tamam. Para üstü toplam kaç lira? Tutara dokun." }, // NEW
    hintTotal: { de: "Tipp auf das ganze Rückgeld.", tr: "Para üstünün tamamına dokun." }, // NEW
    helpTotal: { de: "Auf jedem Bogen steht ein Sprung. Zähl alle Sprünge zusammen und tipp auf diesen Betrag.", tr: "Her yayın üstünde bir zıplama yazıyor. Bütün zıplamaları topla ve o tutara dokun." }, // NEW
    right: { de: "Schnurr! Genau dieses Rückgeld.", tr: "Mır mır! Para üstü tam bu." }, // NEW
    gentle: { de: "Hmm, schau auf die Bogen. Zählen wir die Sprünge zusammen.", tr: "Hmm, yaylara bak. Zıplamaları birlikte toplayalım." }, // NEW
    claim: { de: "Ich habe schon im Kopf gerechnet! Mein Rückgeld steht auf dem Zettel. Stimmt es?", tr: "Ben kafadan hesapladım bile! Para üstüm kâğıtta yazıyor. Doğru mu?" }, // NEW
    yes: { de: "Ja, das stimmt", tr: "Evet, doğru" }, // NEW
    no: { de: "Nein, es ist anders", tr: "Hayır, farklı" }, // NEW, neg-ok: answer to KI-tty's claim
    hintJudge: { de: "Stimmt mein Zettel? Klick auf Ja oder Nein.", tr: "Kâğıdım doğru mu? Evet'e ya da Hayır'a tıkla." }, // NEW
    helpJudge: { de: "Auf meinem Zettel steht mein Rückgeld. Du entscheidest: Stimmt es? Danach zählen wir hoch und prüfen.", tr: "Kâğıdımda benim para üstüm yazıyor. Sen karar ver: Doğru mu? Sonra yukarı sayıp kontrol ederiz." }, // NEW
    check: { de: "Prüfen wir es! Zähl vom Preis hoch. Tipp auf die nächste runde Zahl.", tr: "Hadi kontrol edelim! Fiyattan yukarı say. Bir sonraki yuvarlak sayıya dokun." }, // NEW
    claimWrong: { de: "Oh! Die Sprünge geben ein anderes Rückgeld als mein Zettel. Da habe ich mich vertan. Gut, dass du nachgezählt hast!", tr: "Aa! Zıplamalar kâğıdımdan farklı bir para üstü veriyor. Yanılmışım. İyi ki saydın!" }, // NEW
    claimRight: { de: "Die Sprünge geben genau mein Rückgeld. Diesmal stimmt mein Zettel!", tr: "Zıplamalar tam benim para üstümü veriyor. Bu sefer kâğıdım doğru!" }, // NEW
    done: { de: "Nochmal oder Steiler? Du wählst.", tr: "Bir daha mı, daha zor mu? Sen seç." }, // NEW
    // German only (prices with Rappen); the Turkish code path never picks them (jumps.ts lineFor, hintFor, openers).
    sceneR: { de: "Neue Kundschaft am Kiosk! Schau auf das Preisschild und die Note. Tipp auf den nächsten ganzen Franken.", tr: "" }, // NEW, DE only
    hintR: { de: "Tipp auf den nächsten ganzen Franken.", tr: "" }, // NEW, DE only
    helpR: { de: "Der Preis hängt am Einkauf, die Note liegt am Ende. Spring zuerst zum nächsten ganzen Franken, dann weiter bis zur Note. Tipp auf die Zahlen.", tr: "" }, // NEW, DE only
    nextR: { de: "Gut gesprungen! Wohin jetzt? Tipp auf den nächsten ganzen Franken.", tr: "" }, // NEW, DE only
    checkR: { de: "Prüfen wir es! Zähl vom Preis hoch. Tipp auf den nächsten ganzen Franken.", tr: "" }, // NEW, DE only
    bigR: { de: "Ein grosser Sprung bis zur Note! Zuerst springst du ein kleines Stück. Tipp auf den nächsten ganzen Franken.", tr: "" }, // NEW, DE only
  },
  // Screen and screen-reader labels, never spoken: functions, so voice:cues skips them.
  label: {
    line: (): Bi => ({ de: "Zahlenstrahl", tr: "Sayı doğrusu" }), // NEW
    kasse: (): Bi => ({ de: "Kasse", tr: "Kasa" }), // NEW
    tray: (sum: number): Bi => both((l) => `${l === "de" ? "Rückgeldschale" : "Para üstü tabağı"}, ${moneyWords(l, sum)}`), // NEW
    /** A tick's name with its state: "37 Franken, Preis", "40 Franken, gelandet", "140 lira, buraya zıplandı". */
    tick: (v: number, what: "plain" | "landed" | "price" | "note"): Bi =>
      both((l) => {
        const extra = { plain: "", landed: l === "de" ? ", gelandet" : ", buraya zıplandı", price: l === "de" ? ", Preis" : ", fiyat", note: l === "de" ? ", Note" : ", kâğıt para" }[what];
        return `${moneyWords(l, v)}${extra}`;
      }), // NEW
    pin: (v: number): Bi => both((l) => `${l === "de" ? "Preis" : "Fiyat"}, ${moneyWords(l, v)}`), // NEW
    flag: (v: number): Bi => both((l) => `${l === "de" ? "Note" : "Kâğıt para"}, ${moneyWords(l, v)}`), // NEW
    tag: (v: number): Bi => both((l) => `${l === "de" ? "Preis" : "Fiyat"}: ${money(l, v, { trWhole: true })}`), // NEW
    landedAt: (v: number): Bi => both((l) => `${l === "de" ? "Gelandet bei" : "Varılan yer"} ${moneyWords(l, v)}`), // NEW
    bundle: (v: number): Bi => both((l) => (l === "de" ? `Rückgeld von KI-tty, ${moneyWords(l, v)}` : `KI-tty'nin para üstü, ${moneyWords(l, v)}`)), // NEW
    slip: (v: number): Bi => both((l) => (l === "de" ? `Zettel von KI-tty, ${money(l, v)}` : `KI-tty'nin kâğıdı, ${money(l, v, { trWhole: true })}`)), // NEW
    // One customer per line: text:check reads a line's tr value up to its end, so Oma beside a tr value reads as Turkish.
    bag: (who: Customer): Bi =>
      ({
        papa: { de: "Einkauf von Papa", tr: "Babanın alışverişi" }, // NEW
        mama: { de: "Einkauf von Mama", tr: "Annenin alışverişi" }, // NEW
        babaanne: { de: "Einkauf von Oma", tr: "Babaannenin alışverişi" }, // NEW
      })[who],
    change: (): Bi => ({ de: "Rückgeld", tr: "Para üstü" }), // NEW
    seller: (): Bi => ({ de: "Verkäuferin", tr: "Satıcı" }), // NEW
    kiosk: (): Bi => ({ de: "KIOSK", tr: "BÜFE" }), // NEW
  },
} as const;
