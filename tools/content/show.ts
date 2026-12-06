// `npm run content -- --show <generator> --band <band> --seed <n>`: one practice item as she would
// meet it, in German and Turkish (plan 0001 section 3.5 step 7). The same generator, band and seed
// always print the same text, so "show me what she saw" can be answered from a seed.
import { instantiate } from "../../src/practice/index.ts";
import type { Level, Step } from "../../src/schemas/story.ts";
import { renderItem } from "./test-draws.ts";
import type { PracticeSource } from "./test-draws.ts";

/** The entry with this id, else the one entry that uses a named generator of this name. */
export function findPractice(
  sources: readonly PracticeSource[],
  name: string,
): { ok: true; source: PracticeSource } | { ok: false; message: string } {
  const byId = sources.find((s) => s.entry.id === name);
  if (byId !== undefined) return { ok: true, source: byId };
  const users = sources.filter((s) => s.entry.generator === name);
  const [only] = users;
  if (only !== undefined && users.length === 1) return { ok: true, source: only };
  if (users.length > 1) {
    return { ok: false, message: `the generator ${name} is used by ${users.map((s) => s.entry.id).join(", ")}; name one of these entries` };
  }
  return { ok: false, message: `no practice entry or generator named ${name}` };
}

type AnswerStep = Exclude<Step, { kind: "scene" } | { kind: "why" }>;

export function showItem(source: PracticeSource, band: Level, seed: number): string {
  const { entry } = source;
  const item = instantiate(entry, band, seed, { module: source.module, sets: source.sets });
  // The filled task: a MULTI card's text may keep a language part, which renderItem resolves.
  const { task, lines } = renderItem(item);
  const step = task.steps.find((s): s is AnswerStep => s.kind !== "scene" && s.kind !== "why");
  const card = new Map((step?.options ?? []).map((option) => [option.id, option.text.de]));
  const check = step?.check;
  // A MULTI answer or slip is a set of cards; brackets keep it apart from the signs on the cards.
  const cards = (ids: readonly (string | number)[]) => {
    const texts = ids.map((id) => card.get(String(id)) ?? String(id));
    return check?.type === "MULTI" ? `[${texts.join(", ")}]` : texts.join(" + ");
  };
  const right = check?.type === "CHOICE" ? [check.correct] : check?.type === "MULTI" ? check.correct : [];
  // A MULTI slip that picks no card is left out of the item, so each is labelled by where it came from.
  const slips = (step?.expectedSlips ?? []).map((slip, i) => `${cards([slip.answer].flat())} (${entry.slips[item.slipSources[i] ?? -1]?.answer ?? "?"})`);

  const out = [
    `${entry.id}, band ${band}, seed ${seed} (${source.file})`,
    `draw: ${Object.entries(item.params).map(([name, value]) => `${name} = ${String(value)}`).join(", ")}`,
    `answer: ${cards(right)}`,
    `slips: ${slips.length === 0 ? "none" : slips.join(", ")}`,
    `cards: ${[...card].map(([id, text]) => `${id} ${text}`).join(", ")}`,
  ];
  for (const lang of ["de", "tr"] as const) {
    out.push("", lang);
    for (const { field, line } of lines) {
      out.push(`  ${field}: ${line[lang]}`);
      const spoken = lang === "de" ? line.sayDe : line.sayTr;
      if (spoken !== undefined) out.push(`  ${field} (spoken): ${spoken}`);
    }
  }
  return `${out.join("\n")}\n`;
}
