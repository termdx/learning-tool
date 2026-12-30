import { expect, test, type Page } from "@playwright/test";

const visual = (page: Page, name: string) => page.getByRole("region", { name });

test.beforeEach(async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto("/");
  await page.getByRole("link", { name: "Gradient descent" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Gradient descent");
  expect(errors).toEqual([]);
});

test("a learner can finish the lesson", async ({ page }) => {
  await page.getByRole("button", { name: "Left", exact: true }).click();
  await expect(page.getByText("You step against the slope")).toBeVisible();

  const slope = visual(page, "Feel the slope");
  await expect(slope.getByText("falls to the right")).toBeVisible();
  await slope.getByLabel("Position x").fill("3");
  await expect(slope.getByText("✓ Done")).toBeVisible();

  const byHand = visual(page, "Two steps by hand");
  for (let i = 0; i < 3; i++) await byHand.getByRole("button", { name: "Next step" }).click();
  await expect(byHand.getByRole("button", { name: "Next step" })).toBeDisabled();

  const rate = visual(page, "Choose the step size");
  const ten = rate.getByRole("button", { name: "Take 10 steps" });
  await ten.click();
  await expect(rate.getByText("Goal:")).toBeVisible();
  await rate.getByLabel("Learning rate").fill("1.05");
  await ten.click();
  await expect(rate.getByText("left the chart")).toBeVisible();
  await rate.getByLabel("Learning rate").fill("0.3");
  await ten.click();
  await expect(rate.getByText("✓ Done")).toBeVisible();

  const valleys = visual(page, "Two valleys");
  for (let i = 0; i < 5; i++) await valleys.getByRole("button", { name: "Take 10 steps" }).click();
  await expect(valleys.getByText("Goal:")).toBeVisible();
  await valleys.getByLabel("Starting point").fill("-3.5");
  for (let i = 0; i < 5; i++) await valleys.getByRole("button", { name: "Take 10 steps" }).click();
  await expect(valleys.getByText("✓ Done")).toBeVisible();

  const fit = visual(page, "Fit a line");
  for (let i = 0; i < 5; i++) await fit.getByRole("button", { name: "50 descent steps" }).click();
  await expect(fit.getByText("✓ Done")).toBeVisible();

  await page.getByLabel("Makes it bigger").check();
  await expect(page.getByText("That climbs.")).toBeVisible();
  await page.getByLabel("Makes it smaller").check();
  const answer = page.getByRole("textbox");
  await answer.fill("4");
  await answer.press("Enter");
  await expect(page.getByText("Find the slope at")).toBeVisible();
  await answer.fill("4,2");
  await answer.press("Enter");
  await expect(page.getByText("Lesson complete")).toBeHidden();
  await page.getByLabel("Lower the learning rate").check();
  await expect(page.getByText("Lesson complete")).toBeVisible();
});

test("a runaway learning rate is explained and recoverable", async ({ page }) => {
  const rate = visual(page, "Choose the step size");
  await rate.getByLabel("Learning rate").fill("1.1");
  const ten = rate.getByRole("button", { name: "Take 10 steps" });
  for (let i = 0; i < 4 && (await ten.isEnabled()); i++) await ten.click();
  await expect(rate.getByText("It blew up")).toBeVisible();
  await expect(ten).toBeDisabled();
  await rate.getByRole("button", { name: "Back to start" }).click();
  await expect(ten).toBeEnabled();
});

test("the point can be moved by keyboard and by dragging", async ({ page }) => {
  const slope = visual(page, "Feel the slope");
  const point = slope.locator(".mafs-movable-point").first();
  const x = slope.getByLabel("Position x");
  await point.scrollIntoViewIfNeeded();
  const before = Number(await x.inputValue());
  await point.focus();
  await page.keyboard.press("ArrowRight");
  const afterKey = Number(await x.inputValue());
  expect(afterKey).toBeGreaterThan(before);

  const box = (await point.boundingBox())!;
  const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2];
  await page.mouse.move(cx, cy);
  await page.mouse.down();
  await page.mouse.move(cx + 100, cy, { steps: 5 });
  await page.mouse.up();
  expect(Number(await x.inputValue())).toBeGreaterThan(afterKey);
});

for (const path of ["/lessons/gradient-descent", "/gallery"]) {
  test(`${path} fits a phone screen`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(path);
    await expect(page.locator(".MafsView").first()).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
  });
}
