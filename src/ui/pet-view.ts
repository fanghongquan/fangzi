import type { PetState } from "../core/pet";

export type PetViewVariant = "large" | "compact" | "avatar";

function petStyle(state: PetState): string {
  return [
    `--pet-column: ${state.stage.spriteColumn}`,
    `--pet-row: ${state.stage.spriteRow}`,
    `--pet-progress: ${state.progressPercent}%`,
    `--pet-image: url('${state.species.image}')`,
  ].join("; ");
}

export function renderPetView(
  state: PetState,
  variant: PetViewVariant,
): string {
  const sharedAttributes = `class="pet-view pet-view--${variant}" data-pet-stage="${state.stage.id}" data-pet-species="${state.species.id}" style="${petStyle(state)}"`;

  if (variant === "avatar") {
    return `
      <span ${sharedAttributes} role="img" aria-label="当前宠物：${state.stage.name}">
        <span class="pet-art" aria-hidden="true"></span>
      </span>
    `;
  }

  return `
    <section ${sharedAttributes} aria-label="${state.species.name}成长">
      <div class="pet-art" role="img" aria-label="${state.stage.alt}"></div>
      <div class="pet-copy">
        <span class="pet-kicker">我的灵宠</span>
        <strong class="pet-name">${state.stage.name}</strong>
        <span class="pet-levels">已通关 ${state.completedLevels} / 30 关</span>
        <span class="pet-message">${state.message}</span>
        <div
          class="pet-progress"
          role="progressbar"
          aria-label="${state.species.name}成长进度"
          aria-valuemin="0"
          aria-valuemax="30"
          aria-valuenow="${state.completedLevels}"
        >
          <i class="pet-progress__fill"></i>
        </div>
      </div>
    </section>
  `;
}
