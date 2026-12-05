import { describe, expect, it } from "vitest";
import { APP_NAME } from "../../src/app-info.ts";

describe("smoke", () => {
  it("imports a module from src", () => {
    expect(APP_NAME).toBe("KI-tty");
  });

  it("resolves Motion for React", async () => {
    const { motion } = await import("motion/react");
    expect(motion).toBeDefined();
  });
});
