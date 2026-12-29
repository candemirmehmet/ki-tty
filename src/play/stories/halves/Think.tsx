// After the sheds: KI-tty claims 32 sheds need 8 cuts, she decides, picks WHY, then the idea and its uses.
// One component for the three steps decide, why and idea.
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, JudgeButtons, Scene, Txt, WhyChooser, calmMotion, useCounting, useHelp, useKitty, useWatch } from "../../kit/index.ts";
import type { Bi, Lang } from "../../kit/index.ts";
import { BookSvg, ComputerSvg, DictSvg, GuessSvg, LOOK, ShedSvg, Strip, halving, size } from "./parts.tsx";
import { T } from "./text.ts";

/** The three steps this screen serves: the decision, the why, the idea. */
export type ThinkStage = "decide" | "why" | "idea";
const REPLAY_STEP = 900;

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

/**
 * Stays mounted from the decision to the idea; the story moves `stage` on. Mounted fresh on a later stage
 * (the step bar), it shows what the earlier stages produced. `actions` show once the idea is told.
 */
export function Think({ stage, onDecided, onRight, actions }: { stage: ThinkStage; onDecided: () => void; onRight: () => void; actions: ReactNode }) {
  const k = useKitty();
  const count = useCounting();
  const [sub, setSub] = useState<"claim" | "replay">("claim");
  // Entered on the why or the idea: the 32 row is already halved all the way.
  const [fresh, setFresh] = useState(stage !== "decide");
  // A wrong reason's explanation and its replay: her show, so the reason cards stay locked until it ends.
  const [showing, setShowing] = useState(false);
  useWatch((stage === "decide" && sub === "replay") || showing);

  const sayIdea = () =>
    k.say(T.idea, {
      mood: "proud",
      then: () =>
        k.say(T.useful, {
          then: () =>
            k.say(T.million, {
              then: () => k.say(T.moreOrPractice, { mood: "happy" }),
            }),
        }),
    });

  useEffect(() => {
    k.setHat(null);
    if (stage === "decide")
      k.say(T.claim, {
        mood: "proud",
        then: () => k.say(T.claimAsk, { mood: "thinking" }),
      });
    if (stage === "idea") sayIdea();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- mount only: Think remounts (key) for each step

  // The 32 row halves step by step with a ding, and KI-tty says each number: 32, 16, 8, 4, 2, 1.
  const replay = (then?: () => void) => {
    setFresh(false);
    count.clear();
    count.run("r32", S32.length, {
      step: REPLAY_STEP,
      say: (i) => {
        const sp = S32[i - 1];
        return sp ? String(size(sp)) : null;
      },
      then,
    });
  };

  const decide = (agrees: boolean) => {
    if (stage !== "decide" || sub !== "claim") return;
    k.cut();
    // Her wrong pick, or she caught KI-tty's own mistake: the tumble (B18).
    if (agrees) k.react("wrongPick");
    else k.react("tumble", { item: <ShedSvg w={44} /> });
    setSub("replay");
    // Her wrong pick: the gentle line has no mood of its own. "Nein": KI-tty is glad to be put right.
    k.say(agrees ? T.gentleYes : T.fixedMe, {
      mood: agrees ? undefined : "happy",
      then: () =>
        replay(() =>
          k.say(T.replayDone, {
            mood: "curious",
            queue: true,
            then: onDecided,
          }),
        ),
    });
  };

  const why = (id: string) => {
    k.cut();
    setShowing(false);
    if (id === "a") {
      k.react("cheer");
      onRight();
      k.say(T.whyRight, { mood: "happy", then: sayIdea });
      return;
    }
    k.react("wrongPick");
    setShowing(true);
    k.say(id === "b" ? T.gentleB : T.gentleC, {
      then: () =>
        replay(() => {
          k.setMood("curious");
          setShowing(false);
        }),
    });
  };

  const r32 = stage === "decide" && sub === "claim" ? 1 : fresh ? S32.length : Math.max(1, count.shown("r32"));
  const replayed = stage !== "decide" || count.shown("r32") >= S32.length;
  const phase = stage === "idea" ? "idea" : stage === "why" ? "why" : sub;
  useHelp(phase === "claim" ? T.helpClaim : phase === "replay" ? T.helpWatch : phase === "why" ? T.helpWhy : T.helpIdea);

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
              <Strip total={32} steps={S32} shown={r32} caption={replayed ? T.times(S32.length - 1) : undefined} />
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
                  transition={calmMotion(k.calm, { duration: 0.4, delay: 0.4 + i * 0.3 })}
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
            <JudgeButtons
              choices={[
                { id: "yes", line: T.yesBtn },
                { id: "no", line: T.noBtn },
              ]}
              onPick={(id) => decide(id === "yes")}
            />
            <Hint line={T.claimHint} />
          </>
        )}
        {phase === "replay" && <Hint line={T.watchHint} />}
        {phase === "why" && (
          <>
            <WhyChooser
              reasons={[
                { id: "a", text: T.whyA },
                { id: "b", text: T.whyB },
                { id: "c", text: T.whyC },
              ]}
              right="a"
              onPick={why}
            />
            <Hint line={T.whyHint} />
          </>
        )}
        {phase === "idea" && (
          <>
            {actions}
            <Hint line={T.ideaHint} />
          </>
        )}
      </Actions>
      <style href="ki-tty-halves" precedence="default">
        {LOOK}
      </style>
    </>
  );
}
