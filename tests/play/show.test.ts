// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useShow } from "../../src/play/kit/show.ts";

describe("kit useShow", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("a key that comes back after null starts the show again", () => {
    const onDone = vi.fn();
    const { result, rerender, unmount } = renderHook(({ k }: { k: number | null }) => useShow(k, 2, 100, false, onDone), {
      initialProps: { k: 1 as number | null },
    });
    expect(result.current.running).toBe(1);
    act(() => vi.advanceTimersByTime(250));
    expect(onDone).toHaveBeenCalledTimes(1);
    expect(result.current.running).toBeNull();

    rerender({ k: null });
    rerender({ k: 1 });
    expect(result.current.running).toBe(1);
    act(() => vi.advanceTimersByTime(250));
    expect(onDone).toHaveBeenCalledTimes(2);
    unmount();
  });

  it("the same key twice in a row starts the show once", () => {
    const onDone = vi.fn();
    const { rerender, unmount } = renderHook(({ k }: { k: number | null }) => useShow(k, 2, 100, false, onDone), {
      initialProps: { k: 1 as number | null },
    });
    rerender({ k: 1 });
    act(() => vi.advanceTimersByTime(500));
    expect(onDone).toHaveBeenCalledTimes(1);
    unmount();
  });
});
