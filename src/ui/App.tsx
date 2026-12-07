import { useEffect, useState } from "react";
import { CalmModeProvider, useCalmMode } from "./calm.tsx";
import type { ShellData } from "./data/load.ts";
import { Flow } from "./Flow.tsx";
import { KiTtyPicture } from "./KiTtyPicture.tsx";
import { Logo, Shell } from "./Shell.tsx";

type Outcome = { kind: "error" } | { kind: "ready"; data: ShellData };
type State = { kind: "loading" } | Outcome;

const outcomes = new WeakMap<Promise<ShellData>, Promise<Outcome>>();

/**
 * The outcome of `load`, worked out once per load: main.tsx asks for it as soon as the load starts,
 * so a failure is handled at once (never an unhandled rejection) and logged once, although
 * StrictMode runs the effect below twice.
 */
export function outcomeOf(load: Promise<ShellData>): Promise<Outcome> {
  let outcome = outcomes.get(load);
  if (outcome === undefined) {
    outcome = load.then(
      (data): Outcome => ({ kind: "ready", data }),
      (error: unknown): Outcome => {
        console.error("KI-tty could not load its data", error);
        return { kind: "error" };
      },
    );
    outcomes.set(load, outcome);
  }
  return outcome;
}

/** `load` is started once, before the first render (main.tsx), so a re-render never fetches again. */
export function App({ load }: { load: Promise<ShellData> }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  useEffect(() => {
    let live = true;
    void outcomeOf(load).then((outcome) => {
      if (live) setState(outcome);
    });
    return () => {
      live = false;
    };
  }, [load]);
  if (state.kind === "ready") {
    // One story module is playable so far (task 0028); with none compiled the frame is shown alone.
    const story = state.data.stories[0];
    if (story === undefined) return <Shell data={state.data} />;
    return (
      <Shell data={state.data} moduleReview={story.review}>
        <Flow story={story} ui={state.data.ui} />
      </Shell>
    );
  }
  return (
    <CalmModeProvider>
      <Fallback kind={state.kind} />
    </CalmModeProvider>
  );
}

/** No interface text exists before the ui module is loaded: the app's name and a wordless picture. */
function Fallback({ kind }: { kind: "loading" | "error" }) {
  const { calm } = useCalmMode();
  return (
    <div className="frame" data-calm={calm}>
      <header className="frame-bar">
        <Logo />
      </header>
      <main className="frame-main frame-fallback" data-state={kind} aria-busy={kind === "loading"}>
        <KiTtyPicture mood={kind === "loading" ? "waiting" : "failed"} />
      </main>
    </div>
  );
}
