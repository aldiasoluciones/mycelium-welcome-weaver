import { describe, expect, it } from "vitest";
import { startsProfileInterview } from "@/lib/profile-intent";

describe("Profile interview handoff", () => {
  it("routes a new collaborator to the interview that saves their profile", () => {
    expect(startsProfileInterview("Soy nueva en la empresa y no sé cómo comenzar me ayudas.")).toBe(true);
  });
  it("routes profile activation requests out of the general chat", () => {
    expect(startsProfileInterview("Activa mi perfil de colaborador")).toBe(true);
    expect(startsProfileInterview("Mi nombre es Amelia.")).toBe(true);
  });
  it("keeps ordinary Vault questions in the assistant", () => {
    expect(startsProfileInterview("¿Cuál es la política de vacaciones?")).toBe(false);
    expect(startsProfileInterview("¿Qué herramientas usa Operaciones?")).toBe(false);
  });
});