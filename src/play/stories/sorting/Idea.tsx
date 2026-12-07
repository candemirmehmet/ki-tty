// The picture beside the idea: the sorted shelf, and two short rows merged into one.
import { Txt } from "../../kit/index.ts";
import { Shelf, ThingSvg } from "./parts.tsx";
import type { Item } from "./parts.tsx";
import { T } from "./text.ts";

export function IdeaPicture({
  sorted,
  merge,
}: {
  sorted: readonly Item[];
  merge: readonly (readonly Item[])[];
}) {
  return (
    <div className="so-idea">
      <div className="so-ideabox">
        <h3>
          <Txt line={T.ideaBubble} />
        </h3>
        <Shelf items={sorted} kind="pot" scale={0.7} done={() => true} />
      </div>
      <div className="so-ideabox">
        <h3>
          <Txt line={T.ideaMerge} />
        </h3>
        <div style={{ display: "flex", gap: 14, alignItems: "flex-end" }}>
          {merge.map((g) => (
            <span
              key={g[0]?.id}
              style={{ display: "flex", alignItems: "flex-end" }}
            >
              {g.map((it) => (
                <ThingSvg key={it.id} kind="pot" v={it.v} scale={0.42} />
              ))}
            </span>
          ))}
        </div>
        <span className="so-arrow" aria-hidden="true">
          ▼
        </span>
        <div style={{ display: "flex", alignItems: "flex-end" }}>
          {merge
            .flat()
            .sort((a, b) => a.v - b.v)
            .map((it) => (
              <ThingSvg key={it.id} kind="pot" v={it.v} scale={0.42} />
            ))}
        </div>
      </div>
    </div>
  );
}
