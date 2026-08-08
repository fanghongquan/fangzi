import { expect, test, type Page } from "@playwright/test";

interface AudioEvent {
  frequency?: number;
  start?: number;
  stop?: number;
}

async function installFakeAudioContext(page: Page): Promise<void> {
  await page.addInitScript(() => {
    interface BrowserAudioEvent {
      frequency?: number;
      start?: number;
      stop?: number;
    }

    const audioWindow = window as Window & { __audioEvents: BrowserAudioEvent[] };
    audioWindow.__audioEvents = [];

    class FakeAudioParam {
      constructor(private readonly setValue: (value: number) => void = () => undefined) {}

      setValueAtTime(value: number, _time: number): this {
        this.setValue(value);
        return this;
      }

      linearRampToValueAtTime(_value: number, _time: number): this {
        return this;
      }

      exponentialRampToValueAtTime(_value: number, _time: number): this {
        return this;
      }
    }

    class FakeAudioContext {
      readonly state = "running";
      readonly currentTime = 10;
      readonly destination = {};

      createOscillator() {
        const event: BrowserAudioEvent = {};
        audioWindow.__audioEvents.push(event);
        return {
          type: "sine",
          frequency: new FakeAudioParam((value) => {
            event.frequency = value;
          }),
          connect: () => undefined,
          start: (time: number) => {
            event.start = time;
          },
          stop: (time: number) => {
            event.stop = time;
          },
        };
      }

      createGain() {
        return {
          gain: new FakeAudioParam(),
          connect: () => undefined,
        };
      }

      resume(): Promise<void> {
        return Promise.resolve();
      }

      close(): Promise<void> {
        return Promise.resolve();
      }
    }

    window.AudioContext = FakeAudioContext as unknown as typeof AudioContext;
  });
}

async function readAudioEvents(page: Page): Promise<AudioEvent[]> {
  return page.evaluate(() =>
    (window as Window & { __audioEvents: AudioEvent[] }).__audioEvents.map((event) => ({ ...event })),
  );
}

test("打字音效逐键反馈且首关通关只播放一次三音阶提示", async ({ page }) => {
  const pageErrors: string[] = [];
  const consoleErrors: string[] = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });
  await installFakeAudioContext(page);

  await page.goto("./");
  await expect(page.getByRole("button", { name: "关闭声音" })).toBeVisible();
  await page.getByRole("button", { name: "开始冒险" }).click();
  await page.locator("[data-level='1']").click();

  await expect(page.locator("[data-answer]")).toHaveAttribute("data-answer", "mao");
  await page.keyboard.press("z");
  await expect(page.locator("[data-answer]")).toHaveAttribute("data-answer", "mao");
  await expect(page.locator(".answer-track b")).toHaveText("");

  const answers = ["mao", "gou", "niao", "yu"];
  for (const [index, answer] of answers.entries()) {
    await expect(page.locator("[data-answer]")).toHaveAttribute("data-answer", answer);
    if (index % 2 === 0) {
      for (const _letter of answer) await page.locator(".key--next").click();
    } else {
      await page.keyboard.type(answer);
    }
  }

  await expect(page.getByRole("heading", { name: "闯关成功" })).toBeVisible();
  const events = await readAudioEvents(page);
  const keyEvents = events.slice(0, -3);
  const completionEvents = events.slice(-3);
  const expectedValidLetters = answers.join("").length;

  expect(events).toHaveLength(expectedValidLetters + 1 + 3);
  expect(keyEvents.filter((event) => event.frequency === 440)).toHaveLength(expectedValidLetters);
  expect(keyEvents.filter((event) => event.frequency === 260)).toHaveLength(1);
  expect(keyEvents).toHaveLength(expectedValidLetters + 1);
  for (const event of keyEvents) {
    expect(event.start).toBeDefined();
    expect(event.stop! - event.start!).toBeCloseTo(0.04, 8);
  }
  expect(completionEvents.map((event) => event.frequency)).toEqual([523.25, 659.25, 783.99]);
  for (const event of completionEvents) {
    expect(event.stop! - event.start!).toBeCloseTo(0.12, 8);
  }
  expect(pageErrors).toEqual([]);
  expect(consoleErrors).toEqual([]);
});

test("关闭声音的存档保持静音并可在关卡中即时打开", async ({ page }) => {
  await installFakeAudioContext(page);
  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({ version: 1, unlockedLevel: 1, levels: {}, sound: false, recentLevel: 1 }),
    );
  });

  await page.goto("./");
  await page.getByRole("button", { name: "开始冒险" }).click();
  await page.locator("[data-level='1']").click();
  await page.keyboard.press("m");
  await expect(page.locator(".answer-track b")).toHaveText("m");
  expect(await readAudioEvents(page)).toHaveLength(0);

  await page.getByRole("button", { name: "打开声音" }).click();
  await page.keyboard.press("a");
  await expect(page.locator(".answer-track b")).toHaveText("ma");
  const events = await readAudioEvents(page);
  expect(events).toHaveLength(1);
  expect(events[0]?.frequency).toBe(440);
  expect(events[0]!.stop! - events[0]!.start!).toBeCloseTo(0.04, 8);
});

test("宠物贯穿冒险主链路且游戏头像保持安静", async ({ page, request }) => {
  const petAsset = await request.get("./pets/zhuque-evolution.webp");
  expect(petAsset.status()).toBe(200);
  const faviconAsset = await request.get("./favicon.svg");
  expect(faviconAsset.status()).toBe(200);
  expect(faviconAsset.headers()["content-type"]).toContain("image/svg+xml");

  await page.goto("./");
  await expect(page.locator(".home-screen .pet-view--large[data-pet-stage='egg']")).toBeVisible();

  await page.getByRole("button", { name: "开始冒险" }).click();
  await expect(page.locator(".map-screen .pet-view--compact[data-pet-stage='egg']")).toBeVisible();

  await page.locator("[data-level='1']").click();
  const avatarArt = page.locator(".play-screen .pet-view--avatar .pet-art");
  await expect(avatarArt).toBeVisible();
  expect(await avatarArt.evaluate((art) => getComputedStyle(art).animationName)).toBe("none");
});

test("完成首关并保存解锁进度", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { name: /中文打字\s*大冒险/ })).toBeVisible();
  await page.getByRole("button", { name: "开始冒险" }).click();
  await page.locator("[data-level='1']").click();

  await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  await expect.poll(() => page.locator(".play-header").evaluate((element) => element.getBoundingClientRect().top)).toBeGreaterThanOrEqual(20);

  for (const answer of ["mao", "gou", "niao", "yu"]) {
    await expect(page.locator("[data-answer]")).toHaveAttribute("data-answer", answer);
    for (const _letter of answer) await page.locator(".key--next").click();
  }

  await expect(page.getByRole("heading", { name: "闯关成功" })).toBeVisible();
  await expect(page.locator(".pet-result")).toContainText("成长值 +1");
  await expect(page.locator(".pet-result .pet-view--compact[data-pet-stage='egg']")).toBeVisible();
  const unlockedLevel = await page.evaluate(() => {
    const saved = localStorage.getItem("hanzi-adventure-progress");
    return saved ? JSON.parse(saved).unlockedLevel : 0;
  });
  expect(unlockedLevel).toBe(2);
});

test("第三关首次通关达到门槛时宠物进化", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 3,
        levels: {
          "1": { stars: 3, accuracy: 100 },
          "2": { stars: 3, accuracy: 100 },
        },
        sound: false,
        recentLevel: 2,
      }),
    );
  });

  await page.goto("./");
  await page.getByRole("button", { name: "继续冒险" }).click();
  await page.locator("[data-level='3']").click();

  for (const answer of ["baitu", "xiongmao", "songshu", "hualu"]) {
    await expect(page.locator("[data-answer]")).toHaveAttribute("data-answer", answer);
    for (const _letter of answer) await page.locator(".key--next").click();
  }

  const evolution = page.locator(".pet-result.pet-evolution");
  await expect(evolution).toBeVisible();
  await expect(evolution).toContainText("宠物进化！");
  await expect(evolution).toContainText("裂纹灵蛋");
  const evolvedPetArt = evolution.locator("[data-pet-stage='cracked-egg'] .pet-art");
  await expect(evolvedPetArt).toBeVisible();
  expect(await evolvedPetArt.evaluate((art) => getComputedStyle(art).backgroundPositionX)).toBe("50%");
  expect(await evolvedPetArt.evaluate((art) => getComputedStyle(art).backgroundPositionY)).toBe("0%");
});

test("完成朱雀篇的旧存档可以直接开始青龙第31关", async ({ page, request }) => {
  const petAsset = await request.get("./pets/qinglong-evolution.webp");
  expect(petAsset.status()).toBe(200);

  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 30,
        levels: { "30": { stars: 3, accuracy: 100 } },
        sound: false,
        recentLevel: 30,
      }),
    );
  });

  await page.goto("./");
  await expect(page.getByText("第二篇章 · 青龙觉醒")).toBeVisible();
  await expect(page.locator(".home-screen [data-pet-species='qinglong'][data-pet-stage='dragon-orb']")).toBeVisible();
  await page.getByRole("button", { name: "继续冒险" }).click();

  await expect(page.locator("[data-chapter='qinglong']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-level='31']")).toBeEnabled();
  await page.locator("[data-level='31']").click();
  await expect(page.locator(".play-screen [data-pet-species='qinglong']")).toBeVisible();

  for (const answer of ["qingchen", "shangu", "shiqiao", "xiaolu"]) {
    await expect(page.locator("[data-answer]")).toHaveAttribute("data-answer", answer);
    for (const _letter of answer) await page.locator(".key--next").click();
  }

  await expect(page.getByRole("heading", { name: "闯关成功" })).toBeVisible();
  await expect(page.locator(".pet-result")).toContainText("青龙成长值 +1");
  const savedLevel = await page.evaluate(() => {
    const saved = localStorage.getItem("hanzi-adventure-progress");
    return saved ? JSON.parse(saved).levels?.["31"] : undefined;
  });
  expect(savedLevel).toEqual({ stars: 3, accuracy: 100 });
});

test("伙伴挑战会从拼音回合切换到汉字回合", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({ version: 1, unlockedLevel: 6, levels: {}, sound: false, recentLevel: 6 }),
    );
  });
  await page.goto("./");
  await page.getByRole("button", { name: "继续冒险" }).click();
  await page.locator("[data-level='6']").click();

  for (const answer of ["shan", "lin", "zhu", "ye"]) await page.keyboard.type(answer);

  await expect(page.getByText("新的回合！切换拼音输入法，打出汉字")).toBeVisible();
  const input = page.locator("[data-hanzi-input]");
  await expect(input).toBeFocused();
  await input.fill("山");
  await expect(page.locator("[data-task-progress]")).toHaveText("6 / 8");
});

test("小屏幕上的青龙地图、目标和键盘都保持可见", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "手机浏览器", "仅在手机尺寸检查布局");
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 31,
        levels: { "30": { stars: 3, accuracy: 100 } },
        sound: false,
        recentLevel: 31,
      }),
    );
  });
  await page.goto("./");
  await page.getByRole("button", { name: "继续冒险" }).click();
  await expect(page.locator(".chapter-switcher")).toBeInViewport();
  await page.locator("[data-level='31']").click();

  await expect(page.locator(".target-card")).toBeInViewport();
  await expect(page.locator(".key--next")).toBeInViewport();
  const hasHorizontalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth > window.innerWidth,
  );
  expect(hasHorizontalOverflow).toBe(false);
  const keyWidths = await page.locator(".key").evaluateAll((keys) =>
    keys.map((key) => key.getBoundingClientRect().width),
  );
  expect(Math.min(...keyWidths)).toBeGreaterThanOrEqual(28);
});

test("白虎和玄武宠物素材可以直接加载", async ({ request }) => {
  for (const asset of ["baihu-evolution.webp", "xuanwu-evolution.webp"]) {
    const response = await request.get(`./pets/${asset}`);
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("image/webp");
  }
});

test("完成青龙篇的旧存档自动进入白虎首页、地图和第61关", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 60,
        levels: { "60": { stars: 3, accuracy: 100 } },
        sound: false,
        recentLevel: 60,
      }),
    );
  });

  await page.goto("./");
  await expect(page.getByText("第三篇章 · 白虎踏雪")).toBeVisible();
  await expect(page.locator(".home-screen [data-pet-species='baihu'][data-pet-stage='tiger-seal']")).toBeVisible();
  await page.getByRole("button", { name: "继续冒险" }).click();

  await expect(page.locator("[data-chapter='baihu']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".map-screen [data-pet-species='baihu']")).toBeVisible();
  await expect(page.locator("[data-level='61']")).toBeEnabled();
  await page.locator("[data-level='61']").click();
  await expect(page.locator(".play-screen [data-pet-species='baihu']")).toBeVisible();
  await expect(page.getByText("第 61 关")).toBeVisible();
});

test("完成白虎篇的旧存档自动进入玄武首页、地图和第91关", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 90,
        levels: { "90": { stars: 3, accuracy: 100 } },
        sound: false,
        recentLevel: 90,
      }),
    );
  });

  await page.goto("./");
  await expect(page.getByText("第四篇章 · 玄武镇海")).toBeVisible();
  await expect(page.locator(".home-screen [data-pet-species='xuanwu'][data-pet-stage='xuanwu-shell']")).toBeVisible();
  await page.getByRole("button", { name: "继续冒险" }).click();

  await expect(page.locator("[data-chapter='xuanwu']")).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(".map-screen [data-pet-species='xuanwu']")).toBeVisible();
  await expect(page.locator("[data-level='91']")).toBeEnabled();
  await page.locator("[data-level='91']").click();
  await expect(page.locator(".play-screen [data-pet-species='xuanwu']")).toBeVisible();
  await expect(page.getByText("第 91 关")).toBeVisible();
});

test("汉字任务会完整保留并接受中文标点", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({ version: 1, unlockedLevel: 64, levels: {}, sound: false, recentLevel: 64 }),
    );
  });

  await page.goto("./");
  await page.getByRole("button", { name: "继续冒险" }).click();
  await page.locator("[data-level='64']").click();

  const target = "尊敬老师，友爱同学。";
  await expect(page.locator("[data-answer]")).toHaveAttribute("data-answer", target);
  await expect(page.locator(".target-word")).toHaveAttribute("aria-label", `目标词语 ${target}`);
  await expect(page.locator(".target-unit--punctuation")).toHaveCount(2);
  await page.locator("[data-hanzi-input]").fill(target);
  await expect(page.locator("[data-task-progress]")).toHaveText("2 / 4");
});

test("320px下长目标不横溢出且四篇章为2x2、按键不小于28px", async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== "手机浏览器", "仅在手机尺寸检查布局");
  await page.setViewportSize({ width: 320, height: 900 });
  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 97,
        levels: { "90": { stars: 3, accuracy: 100 } },
        sound: false,
        recentLevel: 97,
      }),
    );
  });

  await page.goto("./");
  await page.getByRole("button", { name: "继续冒险" }).click();
  const tabGrid = await page.locator(".chapter-switcher").evaluate((element) => {
    const style = getComputedStyle(element);
    return {
      columns: style.gridTemplateColumns.split(" ").length,
      rows: style.gridTemplateRows.split(" ").length,
    };
  });
  expect(tabGrid).toEqual({ columns: 2, rows: 2 });

  await page.locator("[data-level='97']").click();
  await expect(page.locator(".target-word--passage")).toBeVisible();
  const targetFits = await page.locator(".target-word--passage").evaluate(
    (element) => element.scrollWidth <= element.clientWidth,
  );
  expect(targetFits).toBe(true);
  const overflowingContent = await page.locator(".target-card").evaluate((card) => {
    const cardRect = card.getBoundingClientRect();
    return [".mode-label", ".target-word", ".answer-track", ".feedback"].filter((selector) => {
      const element = card.querySelector<HTMLElement>(selector);
      if (!element) return true;
      const rect = element.getBoundingClientRect();
      return (
        rect.left < cardRect.left
        || rect.right > cardRect.right
        || element.scrollWidth > element.clientWidth
      );
    });
  });
  expect(overflowingContent).toEqual([]);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  const keyWidths = await page.locator(".key").evaluateAll((keys) =>
    keys.map((key) => key.getBoundingClientRect().width),
  );
  expect(Math.min(...keyWidths)).toBeGreaterThanOrEqual(28);
});

test("完成第120关显示四象终章且不再提供下一关", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem(
      "hanzi-adventure-progress",
      JSON.stringify({
        version: 1,
        unlockedLevel: 120,
        levels: { "119": { stars: 3, accuracy: 100 } },
        sound: false,
        recentLevel: 120,
      }),
    );
  });

  await page.goto("./");
  await page.getByRole("button", { name: "继续冒险" }).click();
  await page.locator("[data-level='120']").click();

  for (let task = 0; task < 4; task += 1) {
    const target = page.locator("[data-answer]");
    const answer = await target.getAttribute("data-answer");
    expect(answer).not.toBeNull();
    const hanziInput = page.locator("[data-hanzi-input]");
    if (await hanziInput.isVisible()) await hanziInput.fill(answer!);
    else await page.keyboard.type(answer!);
  }

  await expect(page.getByRole("heading", { name: "闯关成功" })).toBeVisible();
  await expect(page.locator(".final-awakening")).toContainText("四象守护全部觉醒");
  await expect(page.locator(".final-awakening")).toContainText("全部120关");
  await expect(page.getByRole("button", { name: /下一关/ })).toHaveCount(0);
});
