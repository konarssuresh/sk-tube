import { test, expect } from "@playwright/test";

import { registerViaApi } from "./helpers/auth.js";

test.describe("discovery search", () => {
  test("searches videos and plays a searched video", async ({ page }) => {
    await registerViaApi(page);
    await page.goto("/search/videos");

    await page.getByLabel("Search videos").fill("modern react");
    await page.getByRole("button", { name: "Search" }).click();
    await expect(
      page.getByRole("heading", { name: "Eligible e2e-search-0" }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(
      page.getByRole("heading", { name: "Eligible e2e-search-9" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Eligible e2e-search-10" }),
    ).toHaveCount(0);

    await page.getByRole("link", { name: "Eligible e2e-search-0" }).click();
    await page.waitForURL("**/search/videos/e2e-search-0");

    await expect(
      page.locator('iframe[src*="youtube-nocookie.com/embed/e2e-search-0"]'),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Open on YouTube" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Eligible e2e-search-0" }),
    ).toBeVisible();
    await expect(
      page.getByText("This channel is not in your library."),
    ).toBeVisible();
    await expect(page).toHaveURL(/q=modern(\+|%20)react/);

    await page.getByRole("link", { name: "← Back to Video Search" }).click();
    await page.waitForURL(/\/search\/videos\?q=modern(\+|%20)react/);
    await expect(
      page.getByRole("heading", { name: "Eligible e2e-search-0" }),
    ).toBeVisible();
    await expect(page.getByLabel("Search videos")).toHaveValue("modern react");
  });

  test("rejects ineligible searched videos", async ({ page }) => {
    await registerViaApi(page);

    const response = await page.goto("/search/videos/e2e-search-short");

    expect(response?.status()).toBe(404);
  });

  test("searches channels, adds a discovered channel, and prevents duplicates", async ({
    page,
  }) => {
    await registerViaApi(page);
    await page.goto("/search/channels");

    await page.getByLabel("Search channels").fill("frontend");
    await page.getByRole("button", { name: "Search" }).click();
    const frontendMastersCard = page
      .locator("article")
      .filter({ hasText: "Frontend Masters" });
    await expect(
      frontendMastersCard.getByRole("heading", { name: "Frontend Masters" }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(frontendMastersCard.getByText("Not yet saved")).toBeVisible();

    await frontendMastersCard
      .getByRole("button", { name: "Add to library" })
      .click();

    await expect(frontendMastersCard.getByText("In your library")).toBeVisible({
      timeout: 15_000,
    });
    await expect(
      frontendMastersCard.getByRole("button", { name: "Added" }),
    ).toBeDisabled();

    await page.goto("/dashboard");
    await page.getByRole("button", { name: "Add Channel" }).first().click();
    await page.getByLabel("Channel handle or URL").fill("@FrontendMasters");
    await page.getByRole("button", { name: "Preview channel" }).click();
    await page.getByRole("heading", { name: "Frontend Masters" }).waitFor();
    await page.getByRole("button", { name: "Add channel" }).click();

    await expect(
      page.getByText("This channel is already in your library."),
    ).toBeVisible();
  });

  test("navigates between discover views from the dashboard", async ({ page }) => {
    await registerViaApi(page);
    await page.goto("/dashboard");

    await page.getByRole("link", { name: "Discover" }).click();
    await page.waitForURL("**/search/videos");
    await expect(
      page.getByRole("heading", { name: "Find videos worth watching." }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Channels", exact: true }).click();
    await page.waitForURL("**/search/channels");
    await expect(
      page.getByRole("heading", { name: "Find your next creator." }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Paste & Play" }).click();
    await page.waitForURL("**/search/paste");
    await expect(
      page.getByRole("heading", { name: "Paste and play." }),
    ).toBeVisible();
  });

  test("plays a pasted livestream without adding it to search", async ({ page }) => {
    await registerViaApi(page);

    const searchPlayback = await page.goto("/search/videos/paste-live1");
    expect(searchPlayback?.status()).toBe(404);

    await page.goto("/search/paste");
    await page
      .getByLabel("Paste a YouTube link")
      .fill("https://www.youtube.com/watch?v=paste-live1&t=12");
    await page.getByRole("button", { name: "Show" }).click();

    await expect(
      page.getByRole("heading", { name: "Paste live fixture" }),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.getByText("Live", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Paste live fixture" }).click();
    await page.waitForURL("**/search/paste/paste-live1");

    await expect(
      page.locator('iframe[src*="youtube-nocookie.com/embed/paste-live1"]'),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Open on YouTube" })).toBeVisible();
    await expect(page.getByRole("link", { name: "← Back to Paste & Play" })).toBeVisible();
  });
});
