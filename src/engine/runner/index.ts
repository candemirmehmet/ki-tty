// The task runner (plan 0001 section 3.6): one pure state machine for a scenario and a practice item.

export {
  check,
  deselect,
  hint,
  proceed,
  react,
  reduce,
  select,
  skip,
  start,
  undo,
  view,
  widget,
} from "./runner.ts";
export type {
  Action,
  Attempt,
  AttemptView,
  OptionView,
  Phase,
  RunnerError,
  RunnerOptions,
  RunnerState,
  RunnerView,
  WorkAction,
} from "./runner.ts";
