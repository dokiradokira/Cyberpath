import { expect, test, type Locator, type Page } from "@playwright/test";
import { availableLessons } from "../../src/content/lessons";
import { initialProgress } from "../../src/lib/storage";
import { makeAttempt, saveAttempt } from "../../src/lib/study";

const os = availableLessons.find((l) => l.id === "operating-systems-basics")!;
const hardware = availableLessons.find((l) => l.id === "how-computers-work")!;
const courseUrl = `/courses/${os.id}`;

function attempt(lesson: typeof os, total: number, score: number, day: number) {
  const quiz = lesson.quiz.slice(0, total);
  return makeAttempt(
    { ...lesson, quiz },
    Object.fromEntries(
      quiz.map((q, i) => [q.id, i < score ? q.answer : (q.answer + 1) % 4]),
    ),
    "quiz",
    `fixture-${day}`,
    `2026-11-${day}T01:00:00Z`,
  );
}

test("historical denominators survive restoration and agree across score surfaces", async ({
  page,
}, info) => {
  const history = [
    attempt(os, 5, 5, 20),
    attempt(hardware, 5, 4, 21),
    attempt(os, 7, 5, 22),
  ];
  const seeded = history.reduce(saveAttempt, initialProgress());
  await page.addInitScript((profile) => {
    if (!sessionStorage.getItem("score-fixture")) {
      localStorage.setItem("cyberpath.v1", JSON.stringify(profile));
      sessionStorage.setItem("score-fixture", "1");
    }
  }, seeded);
  await page.goto("/");
  await expect(page.getByText("5 / 7 · 71.4%", { exact: true })).toBeVisible();
  await page.screenshot({ path: info.outputPath("overview.png") });
  await page
    .getByRole("navigation", { name: "主导航" })
    .getByRole("link", { name: "学习进度" })
    .click();
  const osRow = page.getByRole("row").filter({ hasText: "5. 操作系统基础" });
  await expect(osRow.getByRole("cell").nth(2)).toHaveText("5 / 7 · 71.4%");
  await expect(osRow.getByRole("cell").nth(3)).toHaveText("5 / 5 · 100%");
  await expect(
    page
      .getByRole("row")
      .filter({ hasText: "4. 计算机如何工作" })
      .getByRole("cell")
      .nth(2),
  ).toHaveText("4 / 5 · 80%");
  await expect(
    page.getByRole("group", { name: "测验正确率趋势图" }).getByRole("button"),
  ).toHaveCount(3);
  await page.screenshot({ path: info.outputPath("progress.png") });
  await page.goto(courseUrl);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  for (const q of os.quiz)
    await page.locator(`input[name="${q.id}"][value="${q.answer}"]`).check();
  await page.getByRole("button", { name: "提交测验", exact: true }).click();
  await expect(page.getByText(/本次得分：\s*7\s*\/\s*7/)).toBeVisible();
  await page
    .getByRole("navigation", { name: "主导航" })
    .getByRole("link", { name: "学习首页" })
    .click();
  await expect(page.getByText("7 / 7 · 100%", { exact: true })).toBeVisible();
  await page
    .getByRole("navigation", { name: "主导航" })
    .getByRole("link", { name: "学习进度" })
    .click();
  await expect(osRow.getByRole("cell").nth(2)).toHaveText("7 / 7 · 100%");
  await expect(osRow.getByRole("cell").nth(3)).toHaveText("7 / 7 · 100%");
  await expect(
    page.getByRole("group", { name: "测验正确率趋势图" }).getByRole("button"),
  ).toHaveCount(4);
});

test("summary-only scores display no invented denominator", async ({
  page,
}) => {
  const legacy = initialProgress();
  legacy.lessons[os.id].latest = 5;
  legacy.lessons[os.id].best = 5;
  await page.addInitScript((profile) => {
    if (!sessionStorage.getItem("legacy-score")) {
      localStorage.setItem("cyberpath.v1", JSON.stringify(profile));
      sessionStorage.setItem("legacy-score", "1");
    }
  }, legacy);
  await page.goto("/");
  await expect(
    page.getByText("5 题正确（总题数未知）", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "主导航" })
    .getByRole("link", { name: "学习进度" })
    .click();
  await expect(
    page
      .getByRole("row")
      .filter({ hasText: "5. 操作系统基础" })
      .getByText("5 题正确（总题数未知）", { exact: true }),
  ).toHaveCount(2);
});

test("RR calculation withholds the worked solution until an attempt", async ({
  page,
}) => {
  await page.goto(courseUrl);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  const exercise = page.getByRole("region", { name: "Explain exercise" });
  const submit = exercise.getByRole("button", { name: "Submit calculation" });
  await expect(
    exercise.getByText("Reference explanation", { exact: true }),
  ).toHaveCount(0);
  await expect(submit).toBeDisabled();
  await expect(exercise.getByRole("heading", { name: "Hints" })).toBeVisible();
  await exercise
    .getByRole("textbox", { name: "Your explanation" })
    .fill("P1 0–2, P2 2–4. P2 first runs at 2, response 1.");
  await submit.click();
  await expect(exercise.getByText(/P1: completion 9/)).toBeVisible();
  await expect(exercise.getByText(/P2: completion 8/)).toBeVisible();
  await expect(exercise.getByText(/P3: completion 5/)).toBeVisible();
  await expect(
    exercise.getByRole("heading", { name: "Common pitfalls" }),
  ).toBeVisible();
});

async function hit(target: Locator) {
  expect(
    await target.evaluate((el) => {
      const box = el.getBoundingClientRect();
      const x = (box.left + box.right) / 2,
        y = (box.top + box.bottom) / 2;
      const occluder = document.elementFromPoint(x, y);
      return occluder !== null && el.contains(occluder);
    }),
  ).toBe(true);
}

async function inspectControls(
  page: Page,
  width: number,
  mobileWebKit: boolean,
) {
  await page.setViewportSize({ width, height: 844 });
  await page.goto(courseUrl);
  const lab = page.locator("#lab-os");
  const fcfs = lab.getByRole("button", { name: /^FCFS/ });
  await expect(fcfs).toBeEnabled();
  const skip = page.getByRole("link", { name: "跳到正文" });
  // The emulated WebKit keyboard skips links by default. Check the same
  // focused/activated states there, and actual Tab traversal in Chromium.
  if (mobileWebKit) await skip.focus();
  else await page.keyboard.press("Tab");
  await expect(skip).toBeFocused();
  await hit(skip);
  await skip.press("Enter");
  await expect(page.locator("#main")).toBeFocused();
  await expect(skip).not.toBeFocused();
  await fcfs.focus();
  await hit(fcfs);
  await expect(fcfs).toHaveAttribute("aria-pressed", "true");
  const rr = lab.getByRole("button", { name: /^Round Robin/ });
  await rr.focus();
  await hit(rr);
  await rr.press("Enter");
  await expect(rr).toHaveAttribute("aria-pressed", "true");
  const quantum = lab.getByRole("combobox", { name: "时间片长度" });
  await quantum.focus();
  await hit(quantum);
  await quantum.selectOption("1");
  await lab
    .getByRole("combobox", { name: "预测先完成的进程" })
    .selectOption("p3");
  await lab.getByRole("button", { name: "运行到结束" }).click();
  const svg = lab.getByRole("img", { name: /CPU timeline: 0–1 P1/ });
  await expect(svg).toBeVisible();
  await expect(
    lab.getByRole("list", { name: "进程图例" }).getByRole("listitem"),
  ).toHaveCount(3);
  const table = lab.getByRole("region", { name: /调度指标表/ });
  await table.evaluate((el) => el.scrollIntoView({ block: "center" }));
  await table.focus();
  await hit(table);
  const metrics = await table.evaluate((el) => {
    el.scrollLeft = el.scrollWidth;
    const nav = document.querySelector(".sidebar")!.getBoundingClientRect();
    const box = el.getBoundingClientRect();
    return { scroll: el.scrollLeft, bottom: box.bottom, nav: nav.top };
  });
  expect(metrics.scroll).toBeGreaterThan(0);
  expect(metrics.bottom).toBeLessThanOrEqual(metrics.nav);
  await expect(
    table.getByRole("columnheader", { name: "Response" }),
  ).toBeVisible();
  await lab.getByText("如何读懂调度指标", { exact: true }).click();
  await expect(
    lab.getByText("Response time · 响应时间", { exact: true }),
  ).toBeVisible();
  await expect
    .poll(() =>
      page.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
    )
    .toBe(true);
}

test("scheduler focus and scroll avoid fixed navigation on narrow screens", async ({
  page,
}, info) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const width of [390, 320]) {
    await inspectControls(page, width, info.project.name === "webkit-iphone");
    await page.screenshot({ path: info.outputPath(`course-${width}.png`) });
    await page.evaluate(() =>
      window.scrollTo(0, document.documentElement.scrollHeight),
    );
    const footer = page.getByRole("contentinfo");
    await hit(footer);
  }
  await page.goto("/labs#lab-os");
  await expect(
    page.locator("#lab-os").getByRole("button", { name: /^FCFS/ }),
  ).toBeEnabled();
  await page
    .getByRole("heading", { name: "Scheduler: share one CPU", exact: true })
    .evaluate((el) => el.scrollIntoView({ block: "center" }));
  await page.screenshot({ path: info.outputPath("lab-center.png") });
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.goto(`${courseUrl}#osb-scheduling`);
  await expect(
    page
      .locator("#osb-scheduling")
      .getByRole("img", { name: /FCFS worked example/ }),
  ).toBeVisible();
  await page.locator("#osb-scheduling").evaluate((el) => el.scrollIntoView());
  await page.screenshot({ path: info.outputPath("course-desktop.png") });
});
