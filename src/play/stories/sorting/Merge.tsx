// Merging sorted rows: of the two front items always the smaller goes into the new row.
// Groups are merged smallest first (pairs, then fours...), so 8 singles become one row in 7 merges.
import { motion } from "motion/react";
import { useState } from "react";
import type { ReactNode } from "react";
import { Actions, Hint, PickPlace, Piece, Scene, Spot, Txt, sfx, useKitty } from "../../kit/index.ts";
import { CELL_W, ThingSvg, maxH } from "./parts.tsx";
import type { Item } from "./parts.tsx";
import { T } from "./text.ts";
import type { Kind } from "./text.ts";

/** The leftmost neighbouring pair of groups of equal size, the smallest size first. */
function activePair(groups: readonly (readonly Item[])[]): number {
  let best = -1;
  for (let i = 0; i + 1 < groups.length; i++) {
    const a = groups[i]?.length ?? 0;
    if (a === (groups[i + 1]?.length ?? -1) && (best < 0 || a < (groups[best]?.length ?? 0))) best = i;
  }
  return best < 0 ? 0 : best;
}

export function MergeTree({
  kind,
  start,
  scale = 0.8,
  strip = false,
  onDone,
  side,
  extra,
}: {
  kind: Kind;
  start: readonly (readonly Item[])[];
  scale?: number;
  strip?: boolean;
  onDone?: (row: readonly Item[]) => void;
  side?: ReactNode;
  extra?: ReactNode;
}) {
  const k = useKitty();
  const [groups, setGroups] = useState(start);
  const [ta, setTa] = useState(0);
  const [tb, setTb] = useState(0);
  const [out, setOut] = useState<readonly Item[]>([]);
  const [comps, setComps] = useState<readonly (readonly [number, number])[]>([]);
  const [done, setDone] = useState(false);
  const [saidOne, setSaidOne] = useState(false);

  const a = activePair(groups);
  const A = groups[a] ?? [];
  const B = groups[a + 1] ?? [];
  const fa = A[ta];
  const fb = B[tb];
  const total = A.length + B.length;
  const all = groups.flat();
  const top = Math.max(1, ...all.map((x) => x.v));
  const w = Math.max(48, Math.round(CELL_W * scale * 0.8));
  const h = Math.round(maxH(kind) * scale) + 6;

  const place = (piece: string, spot: string): boolean => {
    if (done || spot !== "so-next") return false;
    const fromA = fa && piece === `f-${fa.id}`;
    const fromB = fb && piece === `f-${fb.id}`;
    const chosen = fromA ? fa : fromB ? fb : undefined;
    const other = fromA ? fb : fa;
    if (!chosen) return false;
    if (other && chosen.v > other.v) {
      k.say(T.takeSmaller(kind), { mood: "thinking" });
      return false;
    }
    if (fa && fb) setComps([...comps, [fa.v, fb.v]]);
    const nextOut = [...out, chosen];
    const na = fromA ? ta + 1 : ta;
    const nb = fromB ? tb + 1 : tb;
    if (nextOut.length === total) {
      const next = [...groups.slice(0, a), nextOut, ...groups.slice(a + 2)];
      setGroups(next);
      setTa(0);
      setTb(0);
      setOut([]);
      setSaidOne(false);
      sfx.group();
      if (next.length === 1) {
        setDone(true);
        onDone?.(nextOut);
      } else {
        k.react("hop");
        k.say(T.nextMerge, { mood: "happy" });
      }
      return true;
    }
    setOut(nextOut);
    setTa(na);
    setTb(nb);
    if (!saidOne && (na === A.length || nb === B.length)) {
      setSaidOne(true);
      k.say(T.oneLeft, { mood: "curious" });
    }
    return true;
  };

  const pic = (it: Item) => <ThingSvg kind={kind} v={it.v} scale={scale} />;

  return (
    <>
      <Scene>
        <PickPlace onPlace={place}>
          <div className="so-board">
            {side}
            <div>
              <div className="so-groups">
                {groups.map((g, gi) => {
                  const active = !done && (gi === a || gi === a + 1);
                  const taken = gi === a ? ta : gi === a + 1 ? tb : 0;
                  return (
                    <div key={g.map((x) => x.id).join("")} className="so-group" data-on={active}>
                      <div style={{ display: "flex", alignItems: "flex-end", minHeight: h }}>
                        {g.slice(active ? taken : 0).map((it, i) =>
                          active && i === 0 ? (
                            <Piece key={it.id} id={`f-${it.id}`} label={T.thing(kind, it.v)} className="so-cellbtn" layoutId={k.calm ? undefined : it.id}>
                              {pic(it)}
                            </Piece>
                          ) : (
                            <span key={it.id} role="img" aria-label={k.t(T.thing(kind, it.v))} className="so-pic" style={{ minWidth: w, justifyContent: "center" }}>
                              {pic(it)}
                            </span>
                          ),
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
              {!done && (
                <div className="so-out">
                  <h3>
                    <Txt line={T.newRow} />
                  </h3>
                  <div style={{ display: "flex", gap: 4 }}>
                    {Array.from({ length: total }, (_, i) => {
                      const it = out[i];
                      if (it)
                        return (
                          <span key={it.id} className="so-slot" style={{ width: w, height: h, borderStyle: "solid" }}>
                            <span style={{ display: "flex" }}>{k.calm ? pic(it) : <MotionPic id={it.id}>{pic(it)}</MotionPic>}</span>
                          </span>
                        );
                      return i === out.length ? (
                        <Spot key={`s${i}`} id="so-next" label={T.slotLabel(i + 1)} className="so-slot" style={{ width: w, height: h }} />
                      ) : (
                        <span key={`s${i}`} className="so-slot" style={{ width: w, height: h }} />
                      );
                    })}
                  </div>
                </div>
              )}
              {strip && comps.length > 0 && (
                <div className="so-strip" role="img" aria-label={k.t(T.strip)}>
                  <Txt line={T.strip} />
                  {comps.map(([x, y], i) => (
                    <span key={i} className="so-glyph">
                      <i style={{ height: 4 + (16 * x) / top }} />
                      <i style={{ height: 4 + (16 * y) / top }} />
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </PickPlace>
      </Scene>
      <Actions>
        {extra}
        {!done && <Hint line={T.doMerge} silent={out.length > 0 || groups.length < start.length} />}
      </Actions>
    </>
  );
}

/** The placed copy shares the Piece's layoutId, so it flies into its slot. */
function MotionPic({ id, children }: { id: string; children: ReactNode }) {
  return (
    <motion.span layoutId={id} transition={{ type: "spring", stiffness: 320, damping: 16 }} style={{ display: "flex" }}>
      {children}
    </motion.span>
  );
}
