import { describe, expect, it } from "vitest";
import { APP_NAME } from "../../src/app-info.ts";

describe("smoke", () => {
  it("imports a module from src", () => {
    expect(APP_NAME).toBe("KI-tty");
  });

  // The first import of Motion can outlast the 5 s default on a cold cache or a loaded machine.
  it("resolves Motion for React", { timeout: 30_000 }, async () => {
    const { motion } = await import("motion/react");
    expect(motion).toBeDefined();
  });
});
