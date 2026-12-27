import { expect, test } from "@playwright/test";

test("renders the foundation home page", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", {
      level: 1,
      name: /every match\.\s*one clear tournament\./i,
    }),
  ).toBeVisible();
  await expect(page.getByText("Foundation phase")).toBeVisible();
  await expect(page).toHaveTitle("Maria Tennis");

  const hasHorizontalOverflow = await page.evaluate(
    () =>
      document.documentElement.scrollWidth >
      document.documentElement.clientWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
});
