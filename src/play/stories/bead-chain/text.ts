// Story "bead-chain" (P02 Omas Perlenarmband): every line is a DRAFT for the owner; the Turkish needs a native reader.
// Key paths follow the script ids (p02.<step>.<name> is T.<step>.<name>), so the voice cue ids match.
import type { Bi } from "../../kit/types.ts";
import type { Bead } from "./draws.ts";

const colour: Readonly<Record<Bead, Bi>> = {
  blau: { de: "blau", tr: "mavi" }, // NEW
  gelb: { de: "gelb", tr: "sarı" }, // NEW
  rot: { de: "rot", tr: "kırmızı" }, // NEW
  gruen: { de: "grün", tr: "yeşil" }, // NEW
  lila: { de: "lila", tr: "mor" }, // NEW
};

export const T = {
  title: { de: "Omas Perlenarmband", tr: "Babaannenin boncuk bilekliği" }, // NEW
  board: {
    label: { de: "Omas Armband", tr: "Babaannenin bilekliği" }, // NEW
    kittyLabel: { de: "Mein Armband", tr: "Benim bilekliğim" }, // NEW
  },
  colour,
  // A bead's name: aria and the focus aside of a picture choice.
  bead: {
    blau: { de: "blaue Perle", tr: "mavi boncuk" }, // NEW
    gelb: { de: "gelbe Perle", tr: "sarı boncuk" }, // NEW
    rot: { de: "rote Perle", tr: "kırmızı boncuk" }, // NEW
    gruen: { de: "grüne Perle", tr: "yeşil boncuk" }, // NEW
    lila: { de: "lila Perle", tr: "mor boncuk" }, // NEW
  },
  intro: {
    line: { de: "Miau! Oma fädelt ein Armband aus Perlen. Es wird lang, der Rest liegt noch im Nähkorb. Hilfst du ihr beim Fädeln?", tr: "Miyav! Babaanne boncuklardan bir bileklik diziyor. Bileklik uzun olacak, kalanı dikiş sepetinde duruyor. Dizmesine yardım eder misin?" }, // NEW
    help: { de: "Das ist Omas Armband. Klick auf Los geht's, dann fädeln wir.", tr: "Bu, babaannenin bilekliği. Hadi başlayalım'a tıkla, sonra boncuk dizeriz." }, // NEW
  },
  thread: {
    line: { de: "Schau die Perlen an: blau, gelb, rot, blau, gelb, rot. Welche Perle kommt als Nächstes? Tipp sie unten an.", tr: "Boncuklara bak: mavi, sarı, kırmızı, mavi, sarı, kırmızı. Sırada hangi boncuk var? Aşağıda ona dokun." }, // NEW
    hint: { de: "Tipp die nächste Perle an.", tr: "Sıradaki boncuğa dokun." }, // NEW
    help: { de: "Schau, welche Farbe vor dem leeren Platz steht. Was kam am Anfang nach dieser Farbe? Tipp diese Perle unten an.", tr: "Boş yerden önceki renge bak. Başta bu renkten sonra ne geliyordu? Aşağıda o boncuğa dokun." }, // NEW
    gentle: { de: "Hmm, schau auf den Anfang: blau, gelb, rot. Dann geht es wieder von vorne los.", tr: "Hmm, başa bak: mavi, sarı, kırmızı. Sonra yeniden baştan başlıyor." }, // NEW
    done: { de: "Schnurr! Zwölf Perlen. Die Farben kommen immer in der gleichen Reihenfolge.", tr: "Mır mır! On iki boncuk. Renkler hep aynı sırayla geliyor." }, // NEW
    tray: { de: "Perlen zum Fädeln", tr: "Dizilecek boncuklar" }, // NEW
  },
  any: {
    next: { de: "Klick auf Weiter.", tr: "Devam'a tıkla." }, // NEW
    stampBtn: { de: "Kern stempeln", tr: "Parçayı damgala" }, // NEW
    stampHint: { de: "Klick auf Kern stempeln.", tr: "Parçayı damgala'ya tıkla." }, // NEW
    pickHint: { de: "Welche Perle ist beim Schild? Tipp sie an.", tr: "Etiketteki boncuk hangisi? Ona dokun." }, // NEW
  },
  core: {
    ask: { de: "Ich lege meine Lupe auf die erste Perle. Sie ist blau. Wo kommt die nächste blaue Perle? Tipp sie auf dem Faden an.", tr: "Büyüteci ilk boncuğun üstüne koyuyorum. Mavi bir boncuk. Sonraki mavi boncuk nerede? İpte ona dokun." }, // NEW
    hint: { de: "Tipp die nächste blaue Perle an.", tr: "Sonraki mavi boncuğa dokun." }, // NEW
    help: { de: "Die Lupe zeigt die erste Perle. Geh mit dem Finger nach rechts, bis wieder eine blaue Perle kommt. Tipp sie an.", tr: "Büyüteç ilk boncuğu gösteriyor. Parmağını sağa kaydır, yine mavi bir boncuk gelince dur. Ona dokun." }, // NEW
    gentleColour: { de: "Hmm, diese Perle hat eine andere Farbe. Such die nächste blaue.", tr: "Hmm, bu boncuğun rengi başka. Sonraki maviyi ara." }, // NEW
    gentleFar: { de: "Diese ist auch blau. Weiter links kommt schon eine blaue. Such sie.", tr: "Bu da mavi. Daha solda bir mavi daha var. Onu ara." }, // NEW
    found: { de: "Schnurr! Bei Perle 4 fängt es wieder an. Die ersten drei Perlen sind der Kern: blau, gelb, rot. Der Kern kommt immer wieder.", tr: "Mır mır! Dördüncü boncukta desen yeniden başlıyor. İlk üç boncuk tekrar eden parça: mavi, sarı, kırmızı. Bu parça hep yeniden geliyor." }, // NEW
    stamp: { de: "Mit dem Stempel rahme ich den Kern ein. Jetzt du: Klick auf Kern stempeln, bis das ganze Armband Rahmen hat.", tr: "Damgayla parçanın çevresine çerçeve çiziyorum. Şimdi sen: Bilekliğin hepsi çerçeve olana kadar Parçayı damgala'ya tıkla." }, // NEW
    stampHelp: { de: "Jeder Rahmen hält einen Kern: blau, gelb, rot. Klick auf Kern stempeln. Dann kommt der nächste Rahmen.", tr: "Her çerçevede bir parça var: mavi, sarı, kırmızı. Parçayı damgala'ya tıkla. Sonra bir sonraki çerçeve gelir." }, // NEW
    see: { de: "Vier Rahmen, und in jedem Rahmen das Gleiche: blau, gelb, rot. Zwölf Perlen sind vier Kerne.", tr: "Dört çerçeve, her birinde aynı boncuklar: mavi, sarı, kırmızı. On iki boncuk, dört parça ediyor." }, // NEW
    sign: { de: "Kern:", tr: "Parça:" }, // NEW
  },
  kitty: {
    line: { de: "Oma fädelt auch ein Armband für mich: gelb, blau, gelb, blau. Der Kern hat zwei Perlen. Welche Farbe hat Perle 10 im Nähkorb? Stempel zuerst die Kerne bis zum Schild.", tr: "Babaanne bana da bir bileklik diziyor: sarı, mavi, sarı, mavi. Tekrar eden parçada iki boncuk var. Sepetteki onuncu boncuk ne renk? Önce etikete kadar parçaları damgala." }, // NEW
    help: { de: "Jeder Rahmen hat zwei Plätze: gelb, dann blau. Klick auf Kern stempeln, bis ein Rahmen beim Schild ist. Dann tipp die Perle an, die dort sitzt.", tr: "Her çerçevede iki yer var: önce sarı, sonra mavi. Etikete bir çerçeve gelene kadar Parçayı damgala'ya tıkla. Sonra orada duran boncuğa dokun." }, // NEW
    atTag: { de: "Der fünfte Rahmen endet genau beim Schild. Perle 10 ist die letzte Perle im Kern. Welche Perle ist es?", tr: "Beşinci çerçeve tam etikette bitiyor. Onuncu boncuk, parçanın son boncuğu. Hangi boncuk?" }, // NEW
    right: { de: "Schnurr! Blau. Zieh, Oma!", tr: "Mır mır! Mavi. Çek, babaanne!" }, // NEW
    gentle: { de: "Hmm, schau den Rahmen beim Schild an. Welche Perle ist am Ende vom Kern?", tr: "Hmm, etiketteki çerçeveye bak. Parçanın sonunda hangi boncuk var?" }, // NEW
    even: { de: "Schau: 2, 4, 6, 8, 10. Bei meinem Armband ist jede gerade Perle blau!", tr: "Bak: 2, 4, 6, 8, 10. Benim bilekliğimde her çift boncuk mavi!" }, // NEW
  },
  claim: {
    line: { de: "Jetzt Omas Armband. Perle 20 liegt noch im Nähkorb. Ich weiss es schon: Perle 20 ist blau, weil 20 gerade ist. Wie bei meinem Armband! Stimmt doch, oder?", tr: "Şimdi babaannenin bilekliği. Yirminci boncuk hâlâ sepette. Ben biliyorum: Yirminci boncuk mavi, çünkü 20 çift sayı. Benim bilekliğimdeki gibi! Sence doğru mu?" }, // NEW
    yes: { de: "Ja, sie ist blau", tr: "Evet, mavi" }, // NEW
    no: { de: "Nein, eine andere Farbe", tr: "Hayır, başka bir renk" }, // NEW // neg-ok: answer to KI-tty's claim
    hint: { de: "Stimmt das? Klick auf deine Antwort.", tr: "Doğru mu? Cevabına tıkla." }, // NEW
    help: { de: "Ich sage: Perle 20 ist blau, weil 20 gerade ist. Was meinst du? Klick auf eine Antwort. Dann prüfen wir es mit dem Stempel.", tr: "Diyorum ki: Yirminci boncuk mavi, çünkü 20 çift sayı. Sen ne dersin? Bir cevaba tıkla. Sonra damgayla kontrol ederiz." }, // NEW
    checkYes: { de: "Prüfen wir es! Klick auf Kern stempeln, bis ein Rahmen beim Schild ist.", tr: "Hadi kontrol edelim! Etikete bir çerçeve gelene kadar Parçayı damgala'ya tıkla." }, // NEW
    checkNo: { de: "Eine andere Farbe? Prüfen wir es! Klick auf Kern stempeln, bis ein Rahmen beim Schild ist.", tr: "Başka bir renk mi? Hadi kontrol edelim! Etikete bir çerçeve gelene kadar Parçayı damgala'ya tıkla." }, // NEW
    stampHelp: { de: "Jeder Rahmen hält drei Perlen: blau, gelb, rot. Klick auf Kern stempeln, bis ein Rahmen beim Schild ist. Unten siehst du, wie weit du bist.", tr: "Her çerçevede üç boncuk var: mavi, sarı, kırmızı. Etikete bir çerçeve gelene kadar Parçayı damgala'ya tıkla. Ne kadar ilerlediğini aşağıda görürsün." }, // NEW
    inFrame: { de: "Schau in den Rahmen beim Schild. Welche Perle sitzt beim Schild?", tr: "Etiketteki çerçeveye bak. Etiketteki yerde hangi boncuk var?" }, // NEW
    gentle: { de: "Hmm, schau in den Rahmen beim Schild: Perle 20 ist dort die zweite Perle. Welche Perle ist im Kern die zweite?", tr: "Hmm, etiketteki çerçeveye bak: Yirminci boncuk orada ikinci sırada. Parçada ikinci boncuk hangisi?" }, // NEW
    oops: { de: "Gelb! Wie Perle 2. Schau: Perle 2 ist gerade und gelb, Perle 4 ist gerade und blau. Da habe ich mich vertan!", tr: "Sarı! İkinci boncuk gibi. Bak: İkinci boncuk çift ve sarı, dördüncü boncuk çift ve mavi. Yanılmışım!" }, // NEW
    youRight: { de: "Du hattest recht. Gut, dass du es geprüft hast!", tr: "Haklıymışsın. İyi ki kontrol ettin!" }, // NEW
    weBoth: { de: "Wir haben es beide geglaubt. Gut, dass wir es geprüft haben!", tr: "İkimiz de öyle sandık. İyi ki kontrol ettik!" }, // NEW
    fix: { de: "Bei meinem Armband hat der Kern zwei Perlen. Bei Omas Armband hat er drei. Darum zählen wir hier in Dreierschritten: 3, 6, 9.", tr: "Benim bilekliğimde parçada iki boncuk var. Babaannenin bilekliğinde üç. Bu yüzden burada üçer sayıyoruz: 3, 6, 9." }, // NEW
  },
  why: {
    lead: { de: "Perle 20 sieht aus wie Perle 2.", tr: "Yirminci boncuk ikinci boncuğa benziyor." }, // NEW
    a: { de: "Weil nach 18 Perlen der Kern neu anfängt.", tr: "Çünkü 18 boncuktan sonra parça baştan başlar." }, // NEW
    b: { de: "Weil 20 eine gerade Zahl ist, wie die 2.", tr: "Çünkü 20 de tıpkı 2 gibi bir çift sayıdır." }, // NEW
    c: { de: "Weil in der 20 und in der 2 eine 2 steht.", tr: "Çünkü yirmide de ikide de bir 2 rakamı var." }, // NEW
    hint: { de: "Klick auf den Grund, der stimmt.", tr: "Doğru sebebe tıkla." }, // NEW
    help: { de: "Schau dir die drei Karten an. Warum sieht Perle 20 aus wie Perle 2? Klick auf den Grund.", tr: "Üç karta bak. Yirminci boncuk neden ikinci boncuğa benziyor? Sebebin kartına tıkla." }, // NEW
    gentleB: { de: "Hmm, die 4 ist auch gerade. Und Perle 4 ist blau. Schau auf die Rahmen.", tr: "Hmm, 4 de çift bir sayı. Dördüncü boncuk ise mavi. Çerçevelere bak." }, // NEW
    gentleC: { de: "Hmm, in der 12 steht auch eine 2. Und Perle 12 ist rot. Schau auf die Rahmen.", tr: "Hmm, on ikide de bir 2 rakamı var. On ikinci boncuk ise kırmızı. Çerçevelere bak." }, // NEW
    once: { de: "Wähl noch einmal einen Grund.", tr: "Bir sebep daha seç." }, // NEW
    right: { de: "Schnurr! 18 Perlen sind sechs ganze Kerne. Dann fängt der Kern neu an: Perle 19 ist wie Perle 1, Perle 20 wie Perle 2.", tr: "Mır mır! On sekiz boncuk altı tam parça eder. Sonra parça yeniden başlar: On dokuzuncu boncuk birinci gibi, yirminci boncuk ikinci gibi." }, // NEW
  },
  idea: {
    idea: { de: "So findest du eine Perle weit hinten: Zähl in ganzen Kernen bis kurz vor ihren Platz. Dann zählst du im Kern weiter.", tr: "Uzaktaki bir boncuğu böyle bulursun: Yerine yaklaşana kadar tam parçalarla say. Sonra parçanın içinde saymaya devam et." }, // NEW
    idea2: { de: "Bei Omas Armband sind 99 Perlen 33 Kerne. Perle 100 ist also blau, wie Perle 1.", tr: "Babaannenin bilekliğinde doksan dokuz boncuk otuz üç parça eder. Yani yüzüncü boncuk mavi, birinci boncuk gibi." }, // NEW
    useful: { de: "Das hilft dir bei jedem Muster, das sich wiederholt.", tr: "Bu, kendini tekrar eden her desende işine yarar." }, // NEW
    card: { de: "In ganzen Kernen zählen, dann im Kern weiter", tr: "Tam parçalarla say, sonra parçanın içinde devam et" }, // NEW
    hint: { de: "Klick auf Jetzt üben.", tr: "Şimdi dene'ye tıkla." }, // NEW
    help: { de: "Hier siehst du Omas Armband mit den Rahmen. Schau es dir in Ruhe an. Dann klick auf Jetzt üben.", tr: "Burada babaannenin çerçeveli bilekliğini görüyorsun. Ona rahatça bak. Sonra Şimdi dene'ye tıkla." }, // NEW
  },
  practice: {
    scene: { de: "Jetzt du! Oma fädelt neue Armbänder. Der Rest liegt im Nähkorb.", tr: "Şimdi sen! Babaanne yeni bileklikler diziyor. Kalanı sepette." }, // NEW
    ask: { de: "Welche Perle kommt an den Platz mit dem Schild? Tipp sie unten an.", tr: "Etiketin olduğu yere hangi boncuk gelir? Aşağıda ona dokun." }, // NEW
    help: { de: "Such zuerst den Kern: Wo fängt das Armband wieder von vorne an? Mit Kern stempeln kommst du bis zum Schild. Dann tipp die Perle an.", tr: "Önce tekrar eden parçayı bul: Bileklik nerede yeniden baştan başlıyor? Parçayı damgala ile etikete kadar gidersin. Sonra boncuğa dokun." }, // NEW
    right: { de: "Schnurr! Genau diese Perle liegt beim Schild.", tr: "Mır mır! Etikette tam bu boncuk var." }, // NEW
    look: { de: "Hmm, schau: Der Rahmen beim Schild zeigt diese Perle.", tr: "Hmm, bak: Etiketteki çerçeve bu boncuğu gösteriyor." }, // NEW
    kittyGuess: {
      blau: { de: "Ich glaube, es ist die blaue Perle. Was meinst du?", tr: "Bence mavi boncuk. Sen ne dersin?" }, // NEW
      gelb: { de: "Ich glaube, es ist die gelbe Perle. Was meinst du?", tr: "Bence sarı boncuk. Sen ne dersin?" }, // NEW
      rot: { de: "Ich glaube, es ist die rote Perle. Was meinst du?", tr: "Bence kırmızı boncuk. Sen ne dersin?" }, // NEW
      gruen: { de: "Ich glaube, es ist die grüne Perle. Was meinst du?", tr: "Bence yeşil boncuk. Sen ne dersin?" }, // NEW
      lila: { de: "Ich glaube, es ist die lila Perle. Was meinst du?", tr: "Bence mor boncuk. Sen ne dersin?" }, // NEW
    },
    kittyOops: { de: "Oh! Da habe ich mich vertan. Gut, dass du hingeschaut hast!", tr: "Aa! Yanılmışım. İyi ki baktın!" }, // NEW
    kittyGood: { de: "Diesmal hatte ich recht. Du hast gut geprüft!", tr: "Bu sefer haklıymışım. İyi kontrol ettin!" }, // NEW
    next: { de: "Noch ein Armband? Klick auf Nochmal. Oder probier Steiler.", tr: "Bir bileklik daha mı? Bir daha'ya tıkla. Ya da Daha zor'u dene." }, // NEW
  },
  steep: {
    both: { de: "Zwei Armbänder, beide fangen mit Blau an. An welchem Platz sind beide zum ersten Mal wieder zusammen blau?", tr: "İki bileklik, ikisi de maviyle başlıyor. İkisi ilk kez hangi yerde yeniden birlikte mavi olur?" }, // NEW
    bothHint: { de: "Klick auf eine Zahl.", tr: "Bir sayıya tıkla." }, // NEW
    bothHelp: { de: "Oben hat der Kern weniger Perlen als unten. Stempel beide Kerne. Wo fangen beide Rahmen am gleichen Platz an? Klick auf diese Zahl.", tr: "Üstteki parçada alttakinden az boncuk var. İki parçayı da damgala. İki çerçeve aynı yerde nerede başlıyor? O sayıya tıkla." }, // NEW
    bothRight: { de: "Schnurr! Dort fangen beide Kerne am gleichen Platz neu an.", tr: "Mır mır! Orada iki parça aynı yerde yeniden başlıyor." }, // NEW
    bothEnd: { de: "Hmm, an diesem Platz enden beide Kerne. Einen Platz weiter fangen sie neu an.", tr: "Hmm, bu yerde iki parça da bitiyor. Bir yer sonra yeniden başlıyorlar." }, // NEW
    bothOne: { de: "Hmm, hier fängt ein Kern neu an. Schau auf den anderen Rahmen.", tr: "Hmm, burada bir parça yeniden başlıyor. Öbür çerçeveye bak." }, // NEW
    bothGentle: { de: "Hmm, stempeln wir beide Kerne zusammen.", tr: "Hmm, iki parçayı birlikte damgalayalım." }, // NEW
    claim: {
      n12: { de: "Perle 12 ist wie Perle 2, weil 12 mit einer 2 endet. Stimmt doch, oder?", tr: "On ikinci boncuk ikinci boncuk gibi, çünkü on iki, 2 ile bitiyor. Sence doğru mu?" }, // NEW
      n13: { de: "Perle 13 ist wie Perle 3, weil 13 mit einer 3 endet. Stimmt doch, oder?", tr: "On üçüncü boncuk üçüncü boncuk gibi, çünkü on üç, 3 ile bitiyor. Sence doğru mu?" }, // NEW
      n14: { de: "Perle 14 ist wie Perle 4, weil 14 mit einer 4 endet. Stimmt doch, oder?", tr: "On dördüncü boncuk dördüncü boncuk gibi, çünkü on dört, 4 ile bitiyor. Sence doğru mu?" }, // NEW
      n23: { de: "Perle 23 ist wie Perle 3, weil 23 mit einer 3 endet. Stimmt doch, oder?", tr: "Yirmi üçüncü boncuk üçüncü boncuk gibi, çünkü yirmi üç, 3 ile bitiyor. Sence doğru mu?" }, // NEW
    },
    claimYes: { de: "Ja, sie sind gleich", tr: "Evet, aynılar" }, // NEW
    claimNo: { de: "Nein, sie sind anders", tr: "Hayır, farklılar" }, // NEW // neg-ok: answer to KI-tty's claim
    claimHelp: { de: "Ich sage: Die letzte Ziffer zeigt die Perle. Was meinst du? Klick auf eine Antwort. Dann prüfen wir es mit dem Stempel.", tr: "Diyorum ki: Son rakam boncuğu gösterir. Sen ne dersin? Bir cevaba tıkla. Sonra damgayla kontrol ederiz." }, // NEW
    claimOops: { de: "Die zwei Perlen sind verschieden. Die letzte Ziffer hat mich getäuscht. Da habe ich mich vertan!", tr: "İki boncuk birbirinden farklı. Son rakam beni yanılttı. Yanılmışım!" }, // NEW
    claimFix: {
      n3: { de: "Hier hat der Kern drei Perlen. Darum zählen wir in Dreierschritten bis zum Schild.", tr: "Burada parçada üç boncuk var. Bu yüzden etikete kadar üçer sayıyoruz." }, // NEW
      n4: { de: "Hier hat der Kern vier Perlen. Darum zählen wir in Viererschritten bis zum Schild.", tr: "Burada parçada dört boncuk var. Bu yüzden etikete kadar dörder sayıyoruz." }, // NEW
    },
    claimTrueSee: { de: "Die zwei Perlen sind gleich. Der Kern hat fünf Perlen, zwei Kerne sind 10. Darum passt hier die letzte Ziffer.", tr: "İki boncuk aynı. Parçada beş boncuk var, iki parça 10 eder. Bu yüzden burada son rakam işe yarıyor." }, // NEW
    claimLabel: { de: "Gleich oder anders?", tr: "Aynı mı, farklı mı?" }, // NEW
  },
} as const satisfies Record<string, unknown>;

/** A bead's tap name on the thread (aria only): "Perle 4, blau". */
export const placeName = (n: number, b: Bead): Bi => ({ de: `Perle ${n}, ${colour[b].de}`, tr: `${n} numaralı boncuk, ${colour[b].tr}` }); // NEW // num-ok: a place number, never a count
