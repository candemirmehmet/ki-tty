import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { forgetClicks } from "../../src/play/kit/guide.tsx";

afterEach(() => {
  cleanup();
  forgetClicks();
});
