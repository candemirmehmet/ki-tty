// A story chunk that failed once loads on the next open (React.lazy alone keeps the rejection for good).
import { render, screen, waitFor } from "@testing-library/react";
import { Component, Suspense } from "react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { lazyStory } from "../../src/play/kit/lazy-story.ts";
import { BackPill } from "../../src/play/kit/ui.tsx";

vi.mock("../../src/play/kit/voice-index.ts", async (orig) => ({
  ...(await orig<object>()),
  loadVoiceIndexes: () => Promise.resolve(),
}));
import { Stage } from "./stage.tsx";

class Boundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <p>home</p> : this.props.children;
  }
}

function open(Story: ReturnType<typeof lazyStory>) {
  return render(
    <Boundary>
      <Suspense fallback={null}>
        <Story goHome={() => {}} />
      </Suspense>
    </Boundary>,
  );
}

describe("kit lazyStory", () => {
  it("after a failed load, the next open loads the story", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    let online = false;
    const Story = lazyStory(() => (online ? Promise.resolve(() => <p>story</p>) : Promise.reject(new Error("chunk gone"))));
    const first = open(Story);
    await screen.findByText("home");
    first.unmount();
    online = true;
    open(Story);
    await waitFor(() => expect(screen.getByText("story")).toBeInTheDocument());
    vi.restoreAllMocks();
  });
});

describe("kit BackPill arrowInName", () => {
  it("keeps the arrow in the accessible name, like the pills that read ◀ Zurück", () => {
    render(
      <Stage>
        <BackPill arrowInName onClick={() => {}} />
      </Stage>,
    );
    expect(screen.getByRole("button", { name: "◀ Zurück" })).toHaveClass("pl-back-pill");
  });
});
