import { describe, expect, it } from "vitest";
import { canContinueProfile, EMPTY_PROFILE, PROFILE_STEPS, toggleChoice } from "@/lib/profile-flow";

describe("Activación express del perfil", () => {
  it("reduce la activación a cuatro pasos", () => {
    expect(PROFILE_STEPS).toHaveLength(4);
  });

  it("solo exige identidad y área antes de avanzar", () => {
    expect(canContinueProfile(0, EMPTY_PROFILE)).toBe(false);
    expect(canContinueProfile(0, { ...EMPTY_PROFILE, name: "Camila", title: "Account Executive" })).toBe(true);
    expect(canContinueProfile(1, { ...EMPTY_PROFILE, area: "Ventas" })).toBe(true);
    expect(canContinueProfile(2, EMPTY_PROFILE)).toBe(true);
    expect(canContinueProfile(3, EMPTY_PROFILE)).toBe(true);
  });

  it("permite elegir y quitar sugerencias sin escribir", () => {
    const selected = toggleChoice([], "Negociación enterprise", 10);
    expect(selected).toEqual(["Negociación enterprise"]);
    expect(toggleChoice(selected, "Negociación enterprise", 10)).toEqual([]);
  });
});
