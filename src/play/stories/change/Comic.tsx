// Step 7: KI-tty buys a comic for 13.60 (TR 136 lira) with a 20 note (TR 200); she is the seller. The first jump is
// under a whole Franken, so the line zooms in for it and back out for the jump to the note.
import { useRef, useState } from "react";
import {
  Actions,
  Hint,
  MoneySource,
  MoneyTray,
  NextButton,
  NumberChoices,
  NumberLine,
  PickPlace,
  Scene,
  celebrate,
  money,
  moneyWords,
  sfx,
  useFocusRecovery,
  useHelp,
  useKitty,
  useLangChange,
} from "../../kit/index.ts";
import type { Bi, Lang, NlArc, NlMark, NlView } from "../../kit/index.ts";
import { ComicSvg, KittyPays, NotePic, SellerTag, Tagged } from "./art.tsx";
import { comicOptions } from "./draws.ts";
import { jumpName, jumpText } from "./jumps.ts";
import { inView, tickName, tickText } from "./look.ts";
import { focusIn, pieces, useFocusWhen, useLineFocusOnMount, useTray } from "./parts.tsx";
import { T } from "./text.ts";

const PRICE = { de: 1360, tr: 13600 } as const;
const NOTE = { de: 2000, tr: 20000 } as const;
const WHOLE = { de: 1400, tr: 14000 } as const;
const COARSE: Readonly<Record<Lang, NlView>> = { de: { from: 1300, to: 2000, step: 100 }, tr: { from: 13000, to: 20000, step: 1000 } };
const FINE: Readonly<Record<Lang, NlView>> = { de: { from: 1360, to: 1400, step: 10 }, tr: { from: 13600, to: 14000, step: 100 } };
const KASSE: Readonly<Record<Lang, readonly string[]>> = { de: ["c10", "c20", "c50", "c100", "c200", "c500"], tr: ["c100", "c500", "n1000", "n2000", "n5000"] };

type Stage = "tick14" | "lay40" | "tickNote" | "lay6" | "total" | "done";
const HELP: Readonly<Record<Stage, Bi | null>> = { tick14: T.comic.help, lay40: T.comic.help40, tickNote: T.comic.helpNote, lay6: T.comic.help6, total: T.comic.helpTotal, done: T.shared.next };
const HINT: Readonly<Record<Stage, Bi>> = { tick14: T.comic.hint, lay40: T.comic.hint40, tickNote: T.comic.hintNote, lay6: T.comic.hint6, total: T.comic.hintTotal, done: T.shared.next };

export function ComicPart({ onNext }: { onNext: () => void }) {
  const k = useKitty();
  const lang = k.lang;
  const price = PRICE[lang];
  const note = NOTE[lang];
  const whole = WHOLE[lang];
  const [stage, setStage] = useState<Stage>("tick14");
  const [view, setView] = useState<NlView>(COARSE[lang]);
  const [reached, setReached] = useState<readonly number[]>([]);
  // Arcs on the line: j1 joins only when its draw starts after the zoom, so it never shows whole during the zoom.
  const [arcN, setArcN] = useState(0);
  const [zoom, setZoom] = useState<{ key: number; from: NlView; onDone: () => void } | null>(null);
  const [draw, setDraw] = useState<{ key: number; ids: string[]; onDone: () => void } | null>(null);
  // On mount focus goes to the line's first tick, left of the price; she arrows right from there.
  const [focus, setFocus] = useLineFocusOnMount(COARSE[lang].from);
  const [options, setOptions] = useState<readonly number[]>([]);
  const keys = useRef(0);
  const box = useRef<HTMLDivElement>(null);
  const actions = useRef<HTMLDivElement>(null);
  useHelp(HELP[stage]);
  // "total": focus is still on the Kasse, so it moves to the options; "done": the options leave for Weiter.
  useFocusWhen(stage === "total", actions, "button");
  useFocusRecovery(actions, "button", stage === "done");
  const toKasse = () => focusIn(box, ".ch-kasse .pl-piece");

  const tray = useTray(stage === "lay40" ? whole - price : stage === "lay6" ? note - whole : null, stage === "lay6" ? whole - price : 0, () => {
    if (stage === "lay40") {
      k.say(T.comic.jump2);
      setStage("tickNote");
      setView(COARSE[lang]);
      setZoom({ key: ++keys.current, from: FINE[lang], onDone: () => setFocus({ key: ++keys.current, v: whole }) });
    } else {
      sfx.group();
      setOptions(comicOptions(lang));
      k.say(T.comic.total, { mood: "curious" });
      setStage("total");
    }
  });
  // A language switch keeps her place (B2): the stops, the line's zoom, the options and the tray in the other money.
  useLangChange((to, from) => {
    const f = (v: number) => (v * PRICE[to]) / PRICE[from];
    setReached((r) => r.map(f));
    setView((v) => (v.from === FINE[from].from && v.step === FINE[from].step ? FINE[to] : COARSE[to]));
    setOptions((o) => o.map(f));
    tray.relang(to, f);
  });

  const miss = (line: Bi) => {
    k.react("wrongPick");
    k.say(line, { mood: "thinking" });
  };
  const onTick = (v: number) => {
    k.cut();
    if (stage === "tick14") {
      if (v === whole) {
        sfx.place();
        setReached([whole]);
        setStage("lay40");
        setView(FINE[lang]);
        setZoom({
          key: ++keys.current,
          from: COARSE[lang],
          onDone: () => {
            setArcN(1);
            setDraw({ key: ++keys.current, ids: ["j1"], onDone: toKasse });
          },
        });
        k.say(T.comic.zoom, { mood: "happy" });
      } else if (v < price) miss(T.comic.left);
      else if (v < note) miss(T.comic.past);
      else miss(T.comic.big);
    } else if (stage === "tickNote") {
      if (v === note) {
        sfx.place();
        setReached([whole, note]);
        setArcN(2);
        setStage("lay6");
        setDraw({ key: ++keys.current, ids: ["j2"], onDone: toKasse });
        k.say(T.comic.lay6, { mood: "happy" });
      } else miss(T.comic.hintNote);
    }
  };
  const pick = (n: number) => {
    k.cut();
    if (n === note - price) {
      celebrate(k, "task");
      k.say(T.comic.right, { mood: "proud", then: () => k.say(T.shared.next) });
      setStage("done");
    } else {
      k.react("wrongPick");
      k.say(T.comic.gentle, { mood: "thinking" });
    }
  };

  const arcs: NlArc[] = [
    { id: "j1", from: price, to: whole, text: jumpText(lang, whole - price), name: jumpName(whole - price) },
    { id: "j2", from: whole, to: note, text: jumpText(lang, note - whole), name: jumpName(note - whole) },
  ].slice(0, arcN);
  const marks: NlMark[] = [
    { id: "price", at: price, kind: "pin", label: T.label.pin(price), pic: <Tagged pic={<ComicSvg size={30} />} tag={money(lang, price, { trWhole: true })} /> },
    { id: "note", at: note, kind: "flag", label: T.label.flag(note), pic: <NotePic lang={lang} value={note} size={34} /> },
  ];
  const laying = stage === "lay40" || stage === "lay6";
  const tapping = stage === "tick14" || stage === "tickNote";
  return (
    <>
      <Scene>
        <PickPlace onPlace={tray.onPlace}>
          <div className="ch-col change-comic" ref={box}>
            <div className="ch-row" data-nowrap>
              <KittyPays lang={lang} value={note} />
              <SellerTag />
              <MoneySource
                id="kasse"
                className="ch-kasse"
                lang={lang}
                items={pieces(KASSE[lang])}
                label={T.label.kasse()}
                disabled={!laying}
                guide={stage === "lay6" ? (lang === "de" ? "c500" : "n5000") : lang === "de" ? "c20" : "c100"}
                size={40}
              />
            </div>
            <NumberLine
              view={view}
              label={T.label.line()}
              name={tickName(price, note)}
              format={tickText(lang, view)}
              labelAt={() => true}
              onTick={onTick}
              locked={!tapping}
              decision
              landed={reached}
              marks={inView(view, marks)}
              arcs={arcs.filter((a) => a.from >= view.from && a.to <= view.to)}
              draw={draw}
              zoom={zoom}
              focus={focus}
            />
            <div className="ch-row">
              <MoneyTray id="tray" className="ch-tray" lang={lang} stacks={tray.tray} label={T.label.tray(tray.sum)} accepts={laying} onReturn={tray.onReturn} fly={tray.fly} size={40} />
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions compact>
        <div ref={actions} style={{ display: "contents" }}>
          {stage === "total" && (
            <NumberChoices
              options={options}
              onPick={pick}
              text={(n) => money(lang, n, { trWhole: true })}
              say={(n) => ({ de: moneyWords("de", n), tr: moneyWords("tr", n) })}
              label={T.label.change()}
              size={56}
            />
          )}
          {stage === "done" && <NextButton onClick={onNext} />}
        </div>
        {stage !== "done" && <Hint line={HINT[stage]} silent />}
      </Actions>
    </>
  );
}
