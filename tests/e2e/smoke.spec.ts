import { expect, test } from "@playwright/test";

test("the built app loads and shows its name", async ({ page }) => {
  const remoteRequests: string[] = [];
  page.on("request", (request) => {
    const url = new URL(request.url());
    if (url.hostname !== "localhost" && url.hostname !== "127.0.0.1") remoteRequests.push(request.url());
  });

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("KI-tty");
  expect(remoteRequests).toEqual([]);
});
