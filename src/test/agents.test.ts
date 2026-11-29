import { describe, expect, it } from "vitest";
import { AGENTS, AGENT_IDS, agentForTutor, agentIdSchema, getAgent } from "@/lib/agents";

describe("Agentes de Mycelium", () => {
  it("expone seis agentes con identidad y especialidad propias", () => {
    expect(AGENTS.map((agent) => agent.id)).toEqual([...AGENT_IDS]);
    expect(new Set(AGENTS.map((agent) => agent.name)).size).toBe(6);
    for (const agent of AGENTS) {
      expect(agent.identity.length).toBeGreaterThan(20);
      expect(agent.lens.length).toBeGreaterThan(40);
    }
  });

  it.each([
    ["Maitake", "maitake"],
    ["Celia", "celia"],
    ["Truffle", "truffle"],
    ["Spore", "spore"],
    ["Bolete", "bolete"],
  ] as const)("conecta el tutor %s con su conversación", (tutor, id) => {
    expect(agentForTutor(tutor)).toBe(id);
    expect(getAgent(id).name).toBe(tutor);
  });

  it("mantiene a Myko para onboarding y tutores desconocidos", () => {
    expect(agentForTutor("Myko")).toBe("myko");
    expect(agentForTutor("Tutor sin registrar")).toBe("myko");
  });

  it("rechaza identificadores de agente no registrados", () => {
    expect(agentIdSchema.safeParse("truffle").success).toBe(true);
    expect(agentIdSchema.safeParse("agente-inventado").success).toBe(false);
  });

  it.each([
    ["myko", "Operaciones y onboarding"],
    ["maitake", "Ingeniería y confiabilidad"],
    ["celia", "Procesos y gestión"],
    ["truffle", "Contratos y proveedores"],
    ["spore", "Comunicación interna y seguridad"],
    ["bolete", "Mantenimiento industrial"],
  ] as const)("asigna a %s su especialidad de mantenimiento", (id, area) => {
    expect(getAgent(id).area).toBe(area);
  });
});
