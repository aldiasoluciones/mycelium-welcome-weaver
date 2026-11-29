import { describe, expect, it } from "vitest";
import { agentForTutor, agentIdSchema, getAgent } from "@/lib/agents";
import { AREA_SUGGESTIONS, TUTORS } from "@/lib/profile-flow";
import { INDUSTRIAL_AREA, MAINTENANCE_SCENARIOS } from "@/lib/maintenance";

describe("Mantenimiento industrial", () => {
  it("asigna Bolete al perfil industrial y valida su conversación", () => {
    expect(TUTORS[INDUSTRIAL_AREA]).toBe("Bolete");
    expect(agentForTutor(TUTORS[INDUSTRIAL_AREA] ?? "")).toBe("bolete");
    expect(agentIdSchema.parse("bolete")).toBe("bolete");
    expect(getAgent("bolete").area).toBe(INDUSTRIAL_AREA);
  });
  it("incluye herramientas de gestión de activos", () => {
    expect(AREA_SUGGESTIONS[INDUSTRIAL_AREA]?.tools).toContain("Historial de activos");
  });
  it("ofrece los tres casos industriales sin exceder el límite del servidor", () => {
    expect(MAINTENANCE_SCENARIOS.map((s) => s.id)).toEqual(["hydraulic-leak", "restart", "lubrication"]);
    for (const scenario of MAINTENANCE_SCENARIOS) expect(scenario.scenario.length).toBeLessThanOrEqual(500);
  });
});