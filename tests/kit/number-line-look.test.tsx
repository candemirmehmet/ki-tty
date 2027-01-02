// The NumberLine's line look must draw exactly as before the ruler look joined it (the snapshot was taken first).
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { NumberLine } from "../../src/play/kit/number-line.tsx";
import { Stage } from "./stage.tsx";

const bi = (de: string) => ({ de, tr: de });
const name = (v: number) => bi(String(v));

describe("kit NumberLine, line look unchanged", () => {
  it("staggered with targets, a mark, arcs above and below and a trail", () => {
    const { container } = render(
      <Stage>
        <NumberLine
          view={{ from: 30, to: 50, step: 1 }}
          width={660}
          label={bi("Zahlenstrahl")}
          name={name}
          onTick={() => {}}
          landed={[40]}
          live={(v) => v > 35}
          marks={[{ id: "p", at: 37, kind: "pin", pic: <span>P</span>, label: bi("Preis") }]}
          arcs={[
            { id: "a", from: 30, to: 40, text: "10", name: bi("Sprung") },
            { id: "b", from: 50, to: 45, text: "5", name: bi("zurück"), side: "below" },
          ]}
          trail={[{ id: "t", from: 0, to: 10, text: "10", name: bi("vorher") }]}
        />
      </Stage>,
    );
    expect(container.innerHTML).toMatchSnapshot();
  });
  it("plain scenery", () => {
    const { container } = render(
      <Stage>
        <NumberLine view={{ from: 1300, to: 2000, step: 100 }} width={660} label={bi("Zahlenstrahl")} name={name} format={(v) => `${v / 100}`} />
      </Stage>,
    );
    expect(container.innerHTML).toMatchSnapshot();
  });
});
