// The one YAML reader for content sources and module fixtures (ADR-0021): YAML 1.2 core schema, so
// `no`, `yes`, `on` and `off` stay strings. Duplicate keys, warnings and a second document are errors.
import { readFileSync } from "node:fs";
import { parseDocument } from "yaml";

export class YamlError extends Error {
  /** 1-based, or 0 when the reader gives no position. */
  readonly line: number;
  readonly column: number;

  constructor(message: string, line: number, column: number) {
    super(message);
    this.name = "YamlError";
    this.line = line;
    this.column = column;
  }
}

export function readYaml(text: string): unknown {
  const doc = parseDocument(text, { version: "1.2", schema: "core", uniqueKeys: true, prettyErrors: true });
  const [problem] = [...doc.errors, ...doc.warnings];
  if (problem !== undefined) {
    const [line, column] = [problem.linePos?.[0].line ?? 0, problem.linePos?.[0].col ?? 0];
    throw new YamlError(problem.message.split("\n")[0] ?? problem.message, line, column);
  }
  return doc.toJS();
}

export function readYamlFile(path: string): unknown {
  return readYaml(readFileSync(path, "utf8"));
}
