// Named verified sets (schema.md section 4, "Parameters"): a list in content/sets/<name>.json and the
// name of the verifier that produced it. Loading re-runs the verifier on every entry, so a set edited
// by hand cannot slip a wrong entry past the build. This file takes the parsed JSON; reading the
// file is the caller's job, so the app and the compiler share it without a Node API.

import { SetFile } from "../schemas/story.ts";
import type { SetEntry } from "../schemas/story.ts";
import { PracticeError } from "./error.ts";
import type { Verifiers } from "./types.ts";
import { verifiers } from "./verifiers/index.ts";

export interface VerifiedSet {
  readonly name: string;
  readonly verifier: string;
  readonly entries: readonly SetEntry[];
}

export function loadSet(name: string, data: unknown, registry: Verifiers = verifiers): VerifiedSet {
  const parsed = SetFile.safeParse(data);
  if (!parsed.success) {
    const problems = parsed.error.issues
      .map((issue) => `${issue.path.map(String).join(".") || "(file)"}: ${issue.message}`)
      .join("; ");
    throw new PracticeError("set-file", `Set ${name}: ${problems}`, { setName: name });
  }
  const { verifier: verifierName, entries } = parsed.data;

  const verifier = Object.hasOwn(registry, verifierName) ? registry[verifierName] : undefined;
  if (verifier === undefined) {
    throw new PracticeError("unknown-verifier", `Set ${name} names the verifier ${verifierName}, which is not registered`, {
      setName: name,
    });
  }

  entries.forEach((entry, index) => {
    let right: boolean;
    let cause: unknown;
    try {
      right = verifier(entry) === true;
    } catch (error) {
      right = false;
      cause = error;
    }
    if (!right) {
      throw new PracticeError(
        "set-entry",
        `Set ${name}: entry ${JSON.stringify(entry)} (index ${index}, counted from 0) fails its verifier ${verifierName}`,
        { setName: name, entryIndex: index },
        cause === undefined ? undefined : { cause },
      );
    }
  });

  return { name, verifier: verifierName, entries };
}
