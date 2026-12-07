// Check 11 (schema.md section 6, SPEC section 4 rule 1): at most one meta moment per task. The schema
// allows one value, so a second one (a list, a repeated `metaMoment` key, or a `metaMoments` field)
// never parses; this check reads the source text first, so it still fails with the code. On parsed
// tasks it catches an object that skipped the schema.
import { isMap, isScalar, isSeq, parseDocument } from "yaml";
import { MetaMoment } from "../../../src/schemas/story.ts";
import type { ContentCheck, Finding } from "../checks.ts";

// Only the schema's spelling and its plural; any other `meta...` key is the schema's unknown-key error.
const META_FIELD = /^metaMoments?$/;
const ONE = "a task has at most one meta moment (SPEC section 4, rule 1)";

export const meta: ContentCheck = {
  code: "META",
  kind: "error",
  source: ({ text }) => {
    // Repeated keys kept, so a second metaMoment is seen rather than refused by the reader.
    const doc = parseDocument(text, { version: "1.2", schema: "core", uniqueKeys: false });
    const entries = isMap(doc.contents) ? doc.contents.get("entries", true) : undefined;
    if (!isSeq(entries)) return [];
    return entries.items.flatMap((entry, i): Finding[] => {
      if (!isMap(entry)) return [];
      const fields = entry.items.flatMap((pair) =>
        isScalar(pair.key) && typeof pair.key.value === "string" && META_FIELD.test(pair.key.value)
          ? [{ name: pair.key.value, count: isSeq(pair.value) ? pair.value.items.length : 1 }]
          : [],
      );
      const count = fields.reduce((sum, field) => sum + field.count, 0);
      if (count <= 1) return [];
      const id = entry.get("id");
      return [{
        entryId: typeof id === "string" ? id : `entries.${i}`,
        field: fields.at(-1)?.name ?? "metaMoment",
        message: `${count} meta moments in ${fields.map((f) => f.name).join(" and ")}; ${ONE}`,
      }];
    });
  },
  run: ({ tasks }) =>
    tasks.flatMap((task): Finding[] =>
      MetaMoment.safeParse(task.metaMoment).success
        ? []
        : [{ entryId: task.id, field: "metaMoment", message: `metaMoment is one of ${MetaMoment.options.join(", ")}; ${ONE}` }],
    ),
};
