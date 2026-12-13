const { chromium } = require("playwright"),
  assert = require("node:assert");
(async () => {
  const br = await chromium.launch({ channel: "chrome" });
  try {
    const p = await br.newPage({
        viewport: { width: 1440, height: 960 },
        reducedMotion: "reduce",
      }),
      base = "http://127.0.0.1:3721",
      errors = [];
    p.setDefaultTimeout(4500);
    p.on("pageerror", (e) => {
      errors.push(e.message);
      console.log("error", e.message.slice(0, 120));
    });
    p.on("console", (m) => {
      if (m.type() === "error") {
        errors.push(m.text());
        console.log(m.location().url.slice(0, 100));
      }
    });
    const visit = async (x) => {
      await p.goto(base + "/" + x);
      await p.locator(".load").waitFor({ state: "hidden" });
      await p.waitForTimeout(140);
    };
    const btn = (t) =>
      p.getByRole("button", { name: t, exact: true }).first().click();
    for (let x of [
      "",
      "games/",
      "reviews/",
      "articles/",
      "guides/",
      "news/",
      "gear/",
      "esports/",
      "calendar/",
      "video/",
      "profile/",
      "saved/",
      "editor/",
      "about/",
      "discover/",
      "read/2/",
      "game/1716740/",
    ]) {
      await visit(x);
      for (const width of [1440, 320, 390, 768, 1024, 1280, 2560]) {
        await p.setViewportSize({ width, height: width > 900 ? 960 : 840 });
        await p.evaluate(
          () =>
            new Promise((resolve) =>
              requestAnimationFrame(() =>
                requestAnimationFrame(() => resolve(true)),
              ),
            ),
        );
        const d = await p.evaluate(
          () => document.documentElement.scrollWidth - innerWidth,
        );
        if (d) {
          errors.push(d);
          console.log("overflow", x, width, d);
        }
        if (!x && [1440, 390].includes(width))
          await p.screenshot({ path: "qa/home" + width + ".png" });
      }
      console.log(x || "home");
    }
    await p.setViewportSize({ width: 1400, height: 920 });
    await visit("games/");
    await p
      .getByLabel("Статус", { exact: true })
      .selectOption({ label: "Ожидается" });
    assert.equal(await p.locator(".gc").count(), 4);
    await visit("guides/");
    await p.locator(".bookmark").first().click();
    await visit("saved/");
    assert.equal(await p.locator(".tile").count(), 1);
    await visit("gear/");
    await p.locator(".grid3 button").nth(2).click();
    assert.equal(await p.locator("thead th").count(), 4);
    await visit("games/");
    await p.getByLabel("Поиск игры").fill("starfield");
    assert.equal(await p.locator(".gc").count(), 1);
    await btn("Избранное");
    await visit("profile/");
    assert.equal(await p.locator(".gc").count(), 1);
    await p.keyboard.press("Control+k");
    await p.locator("dialog input").fill("Subnautica");
    await p.keyboard.press("Enter");
    await p.waitForURL("**/game/264710/");
    await visit("calendar/");
    await btn("Жду Rome");
    let dl = p.waitForEvent("download");
    await btn("Все выбранные в ICS");
    assert(
      require("fs")
        .readFileSync(await (await dl).path(), "utf8")
        .includes("20270215"),
    );
    await btn("Месяц");
    await btn("Неделя");
    await visit("editor/");
    await btn("Создать");
    await p.getByLabel("Заголовок", { exact: true }).fill("Тест материала");
    await p.getByLabel("Подзаголовок").fill("Текст");
    await p.locator("textarea").fill("Часть@Абзац");
    await btn("Предпросмотр");
    await btn("Сохранить");
    await p.reload();
    await p.getByText("Тест материала · Черновик").waitFor();
    await visit("video/");
    await p.locator(".videos button").first().click();
    await p.locator("video").evaluate((v) => v.play());
    await p.waitForTimeout(1200);
    await btn("Закрыть");
    await p.locator(".videos button").first().click();
    await p.waitForTimeout(450);
    const time = await p.locator("video").evaluate((v) => v.currentTime);
    console.log("Video time", time);
    assert(time > 0.4);
    await p.keyboard.press("Escape");
    await p.setViewportSize({ width: 375, height: 812 });
    await btn("Меню");
    await p.locator(".mega a").first().click();
    await p.waitForURL("**/news/");
    assert.equal(errors.length, 0);
    console.log("PASS", errors.length);
  } finally {
    await br.close();
  }
})();
