import { expect, test } from "@playwright/test";
import { readPersistedProfile } from "../support/persisted-profile";

test("scheduler lesson connects the worked example to the shared experiment", async ({
  page,
}, testInfo) => {
  if (testInfo.project.name === "webkit-iphone") {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
  }
  await page.goto("/courses/operating-systems-basics#osb-scheduling");
  const chapter = page.locator("#osb-scheduling");
  const lab = chapter.locator("#lab-os");
  await expect(
    chapter.getByRole("img", {
      name: "FCFS worked example: 0–5 P1, 5–8 P2, 8–9 P3",
    }),
  ).toBeVisible();
  await expect(
    chapter.getByRole("img", { name: /^FCFS worked example:/ }).locator("rect"),
  ).toHaveCount(3);
  await expect(page.locator("#lab-os")).toHaveCount(1);
  const prediction = lab.getByLabel("预测先完成的进程");
  const run = lab.getByRole("button", { name: "运行到结束" });
  await expect(prediction).toBeEnabled();
  await expect(run).toBeDisabled();
  await prediction.selectOption("p1");
  if (testInfo.project.name === "webkit-iphone") await run.tap();
  else await run.click();
  await expect(lab.getByRole("status")).toContainText("prediction correct");
  await lab.getByRole("button", { name: /Round Robin/ }).press("Enter");
  await expect(prediction).toHaveValue("");
  await lab.getByLabel("时间片长度").selectOption("1");
  await prediction.selectOption("p3");
  await run.click();
  await expect(lab.getByRole("status")).toContainText(
    "Indexer — prediction correct",
  );
  await expect(
    lab.getByRole("row", { name: "p3 4 1 2 1", exact: true }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  if (testInfo.project.name === "webkit-iphone")
    expect(
      await lab
        .locator("svg")
        .evaluateAll(
          (svgs) =>
            svgs.flatMap((svg) => svg.getAnimations({ subtree: true })).length,
        ),
    ).toBe(0);
  await lab
    .getByRole("img", { name: /^CPU timeline:/ })
    .locator("..")
    .screenshot({
      path: testInfo.outputPath("timeline.png"),
      animations: "disabled",
    });
  await chapter.screenshot({
    path: testInfo.outputPath("scheduler.png"),
    animations: "disabled",
  });
  await lab.getByLabel("Build arrival time").fill("3");
  await lab.getByLabel("Indexer burst time").fill("2");
  await expect(prediction).toHaveValue("");
  await prediction.selectOption("p2");
  await lab.getByRole("button", { name: "下一步", exact: true }).click();
  await expect(
    lab.getByRole("img", { name: "CPU timeline: 0–1 idle" }),
  ).toBeVisible();
  await lab.getByRole("button", { name: "重置实验" }).click();
  await expect(run).toBeDisabled();
  await chapter
    .getByRole("link", { name: "在互动实验中心打开调度实验" })
    .click();
  await expect(page).toHaveURL(/\/labs#lab-os$/);
  await expect(
    page.locator("#lab-os").getByLabel("预测先完成的进程"),
  ).toBeEnabled();
  const center = page.locator("#lab-os");
  await center.getByText("如何读懂调度指标", { exact: true }).click();
  await expect(
    center.getByText("Response time · 响应时间", { exact: true }),
  ).toBeVisible();
  await center.screenshot({
    path: testInfo.outputPath("lab-center.png"),
    animations: "disabled",
  });
  await page.setViewportSize({ width: 320, height: 740 });
  await center.getByRole("button", { name: /Round Robin/ }).click();
  await center.getByLabel("时间片长度").selectOption("4");
  await center.getByLabel("预测先完成的进程").selectOption("p2");
  await center.getByRole("button", { name: "运行到结束" }).click();
  await expect(center.getByRole("status")).toContainText(
    "Video call — prediction correct",
  );
  await expect(
    center.getByRole("img", {
      name: "CPU timeline: 0–4 P1, 4–7 P2, 7–8 P3, 8–9 P1",
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test("new scheduler questions save a seven-question score and targeted feedback", async ({
  page,
}) => {
  await page.goto("/courses/operating-systems-basics");
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  for (const [id, option] of Object.entries({
    o1: 1,
    o2: 2,
    o3: 1,
    o4: 0,
    o5: 3,
    o6: 0,
    o7: 0,
  })) {
    await page.locator(`input[name="${id}"][value="${option}"]`).check();
  }
  await page.getByRole("button", { name: "提交测验", exact: true }).click();
  await expect(page.getByText(/本次得分：\s*6\s*\/\s*7/)).toBeVisible();
  await expect(
    page.getByText(
      /P2 gets its first turn sooner but returns to the queue twice/,
    ),
  ).toBeVisible();
  await expect
    .poll(async () => {
      const profile = await readPersistedProfile(page);
      return profile?.lessons["operating-systems-basics"].incorrect;
    })
    .toEqual(["o7"]);
});
