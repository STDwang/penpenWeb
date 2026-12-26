import { test, expect } from "@playwright/test";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/portfolio";
const sitePath = (path: string) => `${basePath}${path}`;

test("homepage loads in Ink Wash style, switches all 3 styles & layouts, and runs Pet-Cursor", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.text().startsWith("Failed to load resource")) {
      errors.push(message.text());
    }
  });

  await page.goto(sitePath("/"));

  // Default Ink Wash style
  await expect(page.locator("html")).toHaveAttribute("data-style", "ink");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("山海入画");
  await expect(page.locator(".pet-cursor-canvas")).toBeVisible();

  // Verify no personal private info leaks
  const bodyText = await page.locator("body").innerText();
  expect(bodyText).not.toMatch(/王帅鹏|SHUAIPENG|138\s*4948|1946262980|济达|同济/);
  expect(bodyText).toContain("emilycarterclaude@gmail.com");

  // One-click cycle to Japanese Magazine
  await page.locator(".style-cycle-btn").first().click();
  await expect(page.locator("html")).toHaveAttribute("data-style", "magazine");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("游艺与造物特辑");

  // One-click cycle to Retro Desktop OS
  await page.locator(".style-cycle-btn").first().click();
  await expect(page.locator("html")).toHaveAttribute("data-style", "retro");
  await expect(page.locator(".os-workspace")).toBeVisible();
  await expect(page.locator(".os-window")).toHaveCount(4);

  // Switch pet in Pet Roster dialog
  await page.locator(".pet-trigger").first().click();
  const dialog = page.getByRole("dialog", { name: "更换桌宠光标" });
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "柯基" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.locator(".pet-trigger").first()).toContainText("柯基");

  // Cycle back to Ink Wash
  await page.locator(".style-cycle-btn").first().click();
  await expect(page.locator("html")).toHaveAttribute("data-style", "ink");

  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("subpages render cleanly without horizontal overflow or private data", async ({ page }) => {
  for (const route of ["/games", "/lab", "/lab/gpuview", "/lab/real-talk", "/lab/boss-and-company", "/lab/imageplayer", "/about"]) {
    const response = await page.goto(sitePath(route));
    expect(response?.status(), route).toBe(200);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    const text = await page.locator("body").innerText();
    expect(text, route).not.toMatch(/王帅鹏|SHUAIPENG|138\s*4948|1946262980|济达|同济/);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), route).toBe(true);
  }
});
