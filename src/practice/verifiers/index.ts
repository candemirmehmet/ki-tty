// The one list of verifiers for named verified sets (content/sets/). A set file names its verifier;
// loading the set re-runs it on every entry. The Mach 24 solver joins in plan 0005.
// Test-only verifiers are registered in tests, never here.

import type { Verifiers } from "../types.ts";

export const verifiers: Verifiers = {};
