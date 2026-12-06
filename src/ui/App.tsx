import { useEffect, useState } from "react";
import { APP_NAME } from "../app-info.ts";
import type { ShellData } from "./data/load.ts";
import { Shell } from "./Shell.tsx";

type State = { kind: "loading" } | { kind: "error" } | { kind: "ready"; data: ShellData };

/** `load` is started once, before the first render (main.tsx), so a re-render never fetches again. */
export function App({ load }: { load: Promise<ShellData> }) {
  const [state, setState] = useState<State>({ kind: "loading" });
  useEffect(() => {
    let live = true;
    load.then(
      (data) => live && setState({ kind: "ready", data }),
      (error: unknown) => {
        console.error("KI-tty could not load its data", error);
        if (live) setState({ kind: "error" });
      },
    );
    return () => {
      live = false;
    };
  }, [load]);
  if (state.kind === "ready") return <Shell data={state.data} />;
  // No interface text exists before the ui module is loaded: the heading only.
  return (
    <div>
      <header>
        <h1>{APP_NAME}</h1>
      </header>
      <main data-state={state.kind} aria-busy={state.kind === "loading"} />
    </div>
  );
}
