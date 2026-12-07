// After the sheds: KI-tty claims 32 sheds need 8 cuts, she decides, picks WHY, then the idea and its uses.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, BigButton, Scene, Txt, WhyChooser, sfx, useCounting, useKitty } from "../../kit/index.ts";
import type { Bi, Lang } from "../../kit/index.ts";
import { BookSvg, ComputerSvg, DictSvg, GuessSvg, LOOK, ShedSvg, Strip, halving } from "./parts.tsx";
import { T } from "./text.ts";

type Phase = "claim" | "replay" | "why" | "idea";

const S16 = halving(16, 11);
const S32 = halving(32, 23);

/** 1 000 000 halved (rounding up) until 1: twenty halvings. */
const MILLION = (() => {
  const out = [1_000_000];
  let v = 1_000_000;
  while (v > 1) {
    v = Math.ceil(v / 2);
    out.push(v);
  }
  return out;
})();
const fmt = (v: number, lang: Lang) => v.toLocaleString(lang === "de" ? "de-CH" : "tr-TR");

const USES: readonly { id: string; pic: ReactNode; text: Bi }[] = [
  { id: "dict", pic: <DictSvg />, text: T.useDict },
  { id: "page", pic: <BookSvg />, text: T.usePage },
  { id: "guess", pic: <GuessSvg />, text: T.useGuess },
  { id: "pc", pic: <ComputerSvg />, text: T.useComputer },
];

/** `children` (another example, practice) show once the idea is told. */
export function Think({ children }: { children: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const [phase, setPhase] = useState<Phase>("claim");

  useEffect(() => {
    k.setHat(null);
    k.say(T.claim, { mood: "proud", then: () => k.say(T.claimAsk, { mood: "thinking" }) });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const replay = (then?: () => void) => {
    count.clear();
    count.run("r32", S32.length, { step: 900, then });
  };

  const decide = (agrees: boolean) => {
    if (phase !== "claim") return;
    sfx.pop();
    setPhase("replay");
    k.say(agrees ? T.gentleYes : T.fixedMe, { mood: agrees ? "thinking" : "happy" });
    k.later(1600, () => replay(() => k.say(T.replayDone, { mood: "curious", then: () => setPhase("why") })));
  };

  const why = (id: string) => {
    if (id === "a") {
      count.clear();
      k.react("cheer");
      setPhase("idea");
      k.say(T.whyRight, {
        mood: "happy",
        then: () =>
          k.say(T.idea, {
            mood: "proud",
            then: () => k.say(T.useful, { then: () => k.say(T.million, { then: () => k.say(T.moreOrPractice, { mood: "happy" }) }) }),
          }),
      });
      return;
    }
    k.setMood("confused");
    k.say(id === "b" ? T.gentleB : T.gentleC);
    k.later(1400, () => replay());
    k.later(7500, () => k.setMood("curious"));
  };

  const r32 = phase === "claim" ? 1 : Math.max(1, count.shown("r32"));
  const replayed = phase !== "claim" && count.shown("r32") >= S32.length;

  return (
    <>
      <Scene>
        {phase !== "idea" ? (
          <div className="hv-board">
            <div className="hv-line-row">
              <span className="hv-label">
                <ShedSvg w={30} /> <Txt line={T.n16} />
              </span>
              <Strip total={16} steps={S16} caption={T.times(S16.length - 1)} />
            </div>
            <div className="hv-line-row">
              <span className="hv-label">
                <ShedSvg w={30} /> <Txt line={T.n32} />
              </span>
              <Strip total={32} steps={S32} shown={r32} caption={replayed || phase === "why" ? T.times(S32.length - 1) : undefined} />
            </div>
            {phase === "claim" && (
              <motion.div className="hv-claim" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <Txt line={T.claimCard} />
              </motion.div>
            )}
          </div>
        ) : (
          <div className="hv-board">
            <motion.div className="hv-idea" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
              <Txt line={T.ideaShort} />
            </motion.div>
            <div className="hv-uses">
              {USES.map((u, i) => (
                <motion.div
                  key={u.id}
                  className="hv-use"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.4, delay: k.calm ? 0 : 0.4 + i * 0.3 }}
                >
                  {u.pic}
                  <Txt line={u.text} />
                </motion.div>
              ))}
            </div>
            <div className="hv-million" role="img" aria-label={k.t(T.steps20)}>
              {MILLION.map((v, i) => (
                <span key={v}>
                  {i > 0 && "› "}
                  {i === 0 || i === MILLION.length - 1 ? <b>{fmt(v, k.lang)}</b> : fmt(v, k.lang)}
                </span>
              ))}
            </div>
            <p className="hv-caption">
              <Txt line={T.steps20} />
            </p>
          </div>
        )}
      </Scene>
      <Actions>
        {phase === "claim" && (
          <>
            <BigButton tone="same" onClick={() => decide(true)}>
              <Txt line={T.yesBtn} />
            </BigButton>
            <BigButton tone="diff" onClick={() => decide(false)}>
              <Txt line={T.noBtn} />
            </BigButton>
          </>
        )}
        {phase === "why" && (
          <WhyChooser
            reasons={[
              { id: "a", text: T.whyA },
              { id: "b", text: T.whyB },
              { id: "c", text: T.whyC },
            ]}
            onPick={why}
          />
        )}
        {phase === "idea" && children}
      </Actions>
      <style href="ki-tty-halves" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
