import { test, expect } from "@playwright/test";
import { availableLessons } from "../../src/content/lessons";
import { makeAttempt, saveAttempt } from "../../src/lib/study";
import { initialProgress } from "../../src/lib/storage";

const lesson = availableLessons.find(({ id }) => id === "linux-command-line")!;
const url = "/courses/linux-command-line";

test("eight illustrated chapters share one terminal and preserve its path and mode", async ({
  page,
}, info) => {
  const width = /webkit/.test(info.project.name) ? 390 : 1280;
  await page.setViewportSize({ width, height: 900 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(url);
  await expect(page.locator("html")).toHaveAttribute("data-hydrated", "true");
  for (const { id } of lesson.sections) {
    const chapter = page.locator(`#${id}`);
    await expect(chapter.getByRole("img")).toHaveCount(
      id === "lin-shell" ? 2 : 1,
    );
    await expect(chapter.locator("figcaption").first()).not.toBeEmpty();
    await expect(chapter.locator("figcaption").last()).not.toBeEmpty();
  }
  await expect(page.locator("#lin-shell")).toContainText("$HOME");
  await expect(page.locator("#lin-shell")).toContainText("file?.txt");
  await expect(page.locator("#lin-shell")).toContainText("report[1-3].txt");
  await expect(page.locator("#lin-shell")).toContainText("Quote removal");
  const workedExample = page
    .locator("#lin-shell .shell-code")
    .filter({ hasText: "Cyber Path" })
    .filter({ hasText: "file?.txt" })
    .last();
  await expect(workedExample).toContainText("file?.txt");
  await expect(page.locator("#lin-shell")).toContainText(
    "not file10.txt or the report files",
  );
  const prediction = page.locator("#lin-shell .shell-prediction");
  await prediction.locator("summary").click();
  await expect(prediction).toContainText("file1.txt and file2.txt");
  await expect(prediction).toContainText("<$HOME>");
  await expect(page.locator("#lab-terminal")).toHaveCount(1);
  const lab = page.locator("#lin-paths #lab-terminal");
  const input = lab.getByRole("textbox", { name: "输入命令" });
  const output = lab.getByRole("log", { name: "Terminal output" });
  async function command(line: string) {
    await input.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await input.fill(line);
    await input.press("Enter");
  }
  await command("pwd");
  await expect(output).toContainText("/home/student");
  await command("cd projects");
  await command("cat ../readme.txt");
  await expect(output).toContainText(
    "Welcome to the CyberPath practice shell.",
  );
  await command("cd /var/log");
  await command("cat app.log");
  await expect(output).toContainText("upload failed: timeout");
  await command("cd ~");
  await command("mkdir -p notes");
  await command("echo hello > notes/today.txt");
  await command("echo second >> notes/today.txt");
  await command("cat notes/today.txt");
  await expect(output).toContainText("hello\nsecond");
  for (const chapter of ["lin-files", "lin-permissions"]) {
    await page
      .locator(`#${chapter}`)
      .getByRole("link", { name: /返回本课终端/ })
      .click();
    await expect(page).toHaveURL(/#lab-terminal$/);
  }
  await command("chmod 600 notes/today.txt");
  await command("ls -l notes");
  await expect(output).toContainText("-rw-------");
  await command("touch script.sh");
  await command("chmod 755 script.sh");
  await command("ls -l script.sh");
  await expect(output).toContainText("-rwxr-xr-x");
  await expect(page.locator("#lin-pipes")).toContainText(
    "pipefail are not simulated",
  );
  for (const viewport of [width, 320]) {
    await page.setViewportSize({ width: viewport, height: 844 });
    await input.evaluate((el) => el.scrollIntoView({ block: "center" }));
    await input.focus();
    const result = await input.evaluate((el) => {
      const r = el.getBoundingClientRect();
      const top = document
        .querySelector(".sidebar")!
        .getBoundingClientRect().top;
      return {
        noOverflow: document.documentElement.scrollWidth <= innerWidth,
        hit:
          document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2) ===
          el,
        aboveNav: innerWidth > 600 || r.bottom <= top,
      };
    });
    expect(result).toEqual({ noOverflow: true, hit: true, aboveNav: true });
    if (info.project.name === "webkit-iphone") {
      await input.fill(`echo touch-${viewport}`);
      await lab.getByRole("button", { name: "执行", exact: true }).tap();
      await expect
        .poll(async () => (await output.textContent())?.split("\n"))
        .toContain(`touch-${viewport}`);
    }
    await expect(page.locator(".linux-figure svg").first()).toBeVisible();
    await page.screenshot({ path: info.outputPath(`linux-${viewport}.png`) });
  }
  await page.setViewportSize({ width, height: 900 });
  await page.locator("#lin-shell .linux-figure").first().screenshot({
    path: info.outputPath("shell-flow.png"),
  });
  await page
    .locator("#lin-paths")
    .getByRole("link", { name: /互动实验中心打开独立终端/ })
    .click();
  await expect(page).toHaveURL(/\/labs#lab-terminal$/);
  await expect(
    page.locator("#lab-terminal").getByRole("textbox", { name: "输入命令" }),
  ).toBeEnabled();
});

test("Linux glossary and seven-question scoring stay compatible with a five-question attempt", async ({
  page,
}) => {
  const old = { ...lesson, quiz: lesson.quiz.slice(0, 5) };
  const history = makeAttempt(
    old,
    Object.fromEntries(old.quiz.map((q) => [q.id, q.answer])),
    "quiz",
    "old-linux",
    "2026-11-20T01:00:00Z",
  );
  const seeded = saveAttempt(initialProgress(), history);
  await page.addInitScript((profile) => {
    if (!sessionStorage.getItem("legacy-linux")) {
      localStorage.setItem("cyberpath.v1", JSON.stringify(profile));
      sessionStorage.setItem("legacy-linux", "1");
    }
  }, seeded);
  await page.goto("/");
  await expect(page.getByText("5 / 5 · 100%", { exact: true })).toBeVisible();
  await page.goto(url);
  const term = page
    .locator("#lin-pipes")
    .getByRole("button", { name: "解释 file descriptor", exact: true })
    .first();
  await term.click();
  const definition = page.getByRole("region", {
    name: "file descriptor 词汇解释",
  });
  await expect(definition).toContainText("文件描述符");
  await definition
    .getByRole("button", { name: "收藏 file descriptor" })
    .click();
  await expect(
    definition.getByRole("button", { name: "取消收藏 file descriptor" }),
  ).toHaveAttribute("aria-pressed", "true");
  await definition.getByRole("button", { name: "收起解释" }).click();
  for (const q of lesson.quiz)
    await page
      .locator(`input[name="${q.id}"][value="${q.id === "l7" ? 0 : q.answer}"]`)
      .check();
  await page.getByRole("button", { name: "提交测验", exact: true }).click();
  await expect(page.getByText(/本次得分：\s*6\s*\/\s*7/)).toBeVisible();
  await expect(
    page.getByText(/duplication after stdout changes/),
  ).toBeVisible();
  await page
    .getByRole("navigation", { name: "主导航" })
    .getByRole("link", { name: "学习进度" })
    .click();
  const row = page.getByRole("row").filter({ hasText: "6. Linux 与命令行" });
  await expect(row.getByRole("cell").nth(2)).toHaveText("6 / 7 · 85.7%");
  await expect(row.getByRole("cell").nth(3)).toHaveText("5 / 5 · 100%");
});
