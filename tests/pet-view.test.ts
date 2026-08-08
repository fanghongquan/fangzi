import { describe, expect, it } from "vitest";
import type { PetState } from "../src/core/pet";
import { PET_SPECIES, PET_STAGES } from "../src/data/pets";
import { renderPetView } from "../src/ui/pet-view";
import { getPetState } from "../src/core/pet";
import { defaultProgress } from "../src/core/progress";

function petState(stageIndex = 0, completedLevels = 0): PetState {
  const stage = PET_STAGES[stageIndex]!;
  const nextStage = PET_STAGES[stageIndex + 1];
  const remaining = nextStage ? nextStage.threshold - completedLevels : 0;

  return {
    species: PET_SPECIES.zhuque,
    completedLevels,
    stage,
    nextStage,
    remaining,
    progressPercent: Math.round((completedLevels / 30) * 100),
    message: nextStage
      ? `再过 ${remaining} 关，成长为${nextStage.name}`
      : "朱雀已经完全觉醒",
  };
}

function renderIntoDocument(state: PetState, variant: "large" | "compact" | "avatar") {
  document.body.innerHTML = renderPetView(state, variant);
  return document.body.firstElementChild as HTMLElement;
}

describe("朱雀宠物视图", () => {
  it("大卡片显示灵蛋阶段、成长文案和零进度", () => {
    const view = renderIntoDocument(petState(), "large");

    expect(view.tagName).toBe("SECTION");
    expect(view.classList.contains("pet-view--large")).toBe(true);
    expect(view.dataset.petStage).toBe("egg");
    expect(view.getAttribute("style")).toContain("--pet-column: 0");
    expect(view.getAttribute("style")).toContain("--pet-row: 0");
    expect(view.getAttribute("style")).toContain("--pet-progress: 0%");

    const art = view.querySelector<HTMLElement>(".pet-art");
    expect(art?.getAttribute("role")).toBe("img");
    expect(art?.getAttribute("aria-label")).toBe("带火焰纹样的朱雀灵蛋");

    const copy = view.querySelector(".pet-copy");
    expect(copy?.querySelector(".pet-kicker")?.textContent).toBe("我的灵宠");
    expect(copy?.querySelector(".pet-name")?.textContent).toBe("灵蛋");
    expect(copy?.querySelector(".pet-levels")?.textContent).toBe("已通关 0 / 30 关");
    expect(copy?.querySelector(".pet-message")?.textContent).toBe(
      "再过 3 关，成长为裂纹灵蛋",
    );

    const progress = view.querySelector<HTMLElement>("[role='progressbar']");
    expect(progress?.getAttribute("aria-label")).toBe("朱雀成长进度");
    expect(progress?.getAttribute("aria-valuemin")).toBe("0");
    expect(progress?.getAttribute("aria-valuemax")).toBe("30");
    expect(progress?.getAttribute("aria-valuenow")).toBe("0");
  });

  it("紧凑卡片沿用可供样式定位的标签结构和中文文案", () => {
    const view = renderIntoDocument(petState(3, 12), "compact");

    expect(view.tagName).toBe("SECTION");
    expect(view.classList.contains("pet-view--compact")).toBe(true);
    expect(view.dataset.petStage).toBe("young-bird");
    expect(view.getAttribute("style")).toContain("--pet-column: 0");
    expect(view.getAttribute("style")).toContain("--pet-row: 1");
    expect(view.getAttribute("style")).toContain("--pet-progress: 40%");
    expect(view.querySelector(".pet-art[role='img']")?.getAttribute("aria-label")).toBe(
      "长出火焰尾羽的朱雀雏鸟",
    );
    expect(view.querySelector(".pet-copy .pet-kicker")?.textContent).toBe("我的灵宠");
    expect(view.querySelector(".pet-copy .pet-name")?.textContent).toBe("火羽雏鸟");
    expect(view.querySelector(".pet-copy .pet-levels")?.textContent).toBe(
      "已通关 12 / 30 关",
    );
    expect(view.querySelector(".pet-copy .pet-message")?.textContent).toBe(
      "再过 8 关，成长为朱雀少年",
    );
    expect(view.querySelector("[role='progressbar']")?.getAttribute("aria-valuenow")).toBe(
      "12",
    );
  });

  it("头像只公布当前宠物的中文名称并隐藏装饰图", () => {
    const view = renderIntoDocument(petState(), "avatar");

    expect(view.dataset.petStage).toBe("egg");
    expect(view.classList.contains("pet-view--avatar")).toBe(true);
    expect(
      document.querySelector("[role='img'][aria-label='当前宠物：灵蛋']"),
    ).toBe(view);
    expect(view.getAttribute("style")).toContain("--pet-column: 0");
    expect(view.getAttribute("style")).toContain("--pet-row: 0");
    expect(view.getAttribute("style")).toContain("--pet-progress: 0%");
    expect(view.querySelector(".pet-art")?.getAttribute("aria-hidden")).toBe("true");
    expect(view.querySelector(".pet-copy")).toBeNull();
  });

  it.each([
    {
      stageIndex: 0,
      completedLevels: 0,
      id: "egg",
      column: 0,
      row: 0,
      name: "灵蛋",
      alt: "带火焰纹样的朱雀灵蛋",
    },
    {
      stageIndex: 1,
      completedLevels: 3,
      id: "cracked-egg",
      column: 1,
      row: 0,
      name: "裂纹灵蛋",
      alt: "出现亮光裂纹的朱雀灵蛋",
    },
    {
      stageIndex: 2,
      completedLevels: 6,
      id: "hatchling",
      column: 2,
      row: 0,
      name: "赤羽幼鸟",
      alt: "睁着大眼睛的赤羽幼鸟",
    },
    {
      stageIndex: 3,
      completedLevels: 12,
      id: "young-bird",
      column: 0,
      row: 1,
      name: "火羽雏鸟",
      alt: "长出火焰尾羽的朱雀雏鸟",
    },
    {
      stageIndex: 4,
      completedLevels: 20,
      id: "teen-zhuque",
      column: 1,
      row: 1,
      name: "朱雀少年",
      alt: "展开红金羽翼的少年朱雀",
    },
    {
      stageIndex: 5,
      completedLevels: 30,
      id: "zhuque",
      column: 2,
      row: 1,
      name: "神兽朱雀",
      alt: "展开红金羽翼的神兽朱雀",
    },
  ])("正确渲染 $name 的精灵格与中文替代文本", (stage) => {
    const view = renderIntoDocument(
      petState(stage.stageIndex, stage.completedLevels),
      "large",
    );

    expect(view.dataset.petStage).toBe(stage.id);
    expect(view.style.getPropertyValue("--pet-column")).toBe(String(stage.column));
    expect(view.style.getPropertyValue("--pet-row")).toBe(String(stage.row));
    expect(view.querySelector(".pet-name")?.textContent).toBe(stage.name);
    expect(view.querySelector(".pet-art[role='img']")?.getAttribute("aria-label")).toBe(
      stage.alt,
    );
  });

  it("最终朱雀显示完全觉醒状态且不再预告下一阶段", () => {
    const state = petState(5, 30);
    const view = renderIntoDocument(state, "large");

    expect(state.nextStage).toBeUndefined();
    expect(view.querySelector(".pet-message")?.textContent).toBe("朱雀已经完全觉醒");
    expect(view.querySelector(".pet-message")?.textContent).not.toContain("成长为");
    expect(view.querySelector("[role='progressbar']")?.getAttribute("aria-valuenow")).toBe(
      "30",
    );
    expect(view.style.getPropertyValue("--pet-progress")).toBe("100%");
  });

  it("青龙卡片使用青龙图片和专属成长标签", () => {
    const view = renderIntoDocument(
      getPetState(defaultProgress(), "qinglong"),
      "large",
    );

    expect(view.dataset.petSpecies).toBe("qinglong");
    expect(view.style.getPropertyValue("--pet-image")).toContain(
      "qinglong-evolution.webp",
    );
    expect(view.textContent).toContain("青龙珠");
    expect(view.textContent).toContain("已通关 0 / 30 关");
    expect(view.querySelector("[role='progressbar']")?.getAttribute("aria-label")).toBe(
      "青龙成长进度",
    );
  });

  it.each([
    {
      speciesId: "baihu" as const,
      image: "baihu-evolution.webp",
      stageName: "白虎印",
      progressLabel: "白虎成长进度",
    },
    {
      speciesId: "xuanwu" as const,
      image: "xuanwu-evolution.webp",
      stageName: "玄武灵甲",
      progressLabel: "玄武成长进度",
    },
  ])("$speciesId 卡片使用专属图片、物种属性与进度标签", (expected) => {
    const view = renderIntoDocument(
      getPetState(defaultProgress(), expected.speciesId),
      "large",
    );

    expect(view.dataset.petSpecies).toBe(expected.speciesId);
    expect(view.style.getPropertyValue("--pet-image")).toContain(expected.image);
    expect(view.querySelector(".pet-name")?.textContent).toBe(expected.stageName);
    expect(view.querySelector(".pet-levels")?.textContent).toBe("已通关 0 / 30 关");
    expect(view.querySelector("[role='progressbar']")?.getAttribute("aria-label")).toBe(
      expected.progressLabel,
    );
    expect(view.querySelector("[role='progressbar']")?.getAttribute("aria-valuemax")).toBe(
      "30",
    );
    expect(view.querySelector("[role='progressbar']")?.getAttribute("aria-valuenow")).toBe(
      "0",
    );
  });
});
