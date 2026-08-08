import { expect, test } from "@playwright/test";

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
