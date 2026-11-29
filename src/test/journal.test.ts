import { describe, expect, it } from "vitest";
import { defaultShift, journalInput } from "@/lib/journal";

export const entry = {
  id: "11111111-1111-4111-8111-111111111111", occurred_at: "2026-11-29T02:00:00Z", shift: "Noche",
  author: "Técnica de prueba", profile_id: null, asset: "P-DEMO", observation: "Vibración",
  activities: "Revisión documental", news: "Observación de prueba", handover: "Revisión pendiente", lesson: "Conservar contexto", shared_consent: true,
};

describe("Diario de turnos", () => {
  it("no comparte registros sin aceptación explícita", () => {
    expect(journalInput.safeParse({ ...entry, shared_consent: false }).success).toBe(false);
    expect(journalInput.safeParse(entry).success).toBe(true);
  });
  it("requiere activo, responsable y novedad para preservar el relevo", () => {
    for (const field of ["asset", "author", "news"]) expect(journalInput.safeParse({ ...entry, [field]: "  " }).success).toBe(false);
  });
  it("conserva fecha declarada independiente de la fecha de guardado", () => {
    expect(journalInput.parse(entry).occurred_at).toBe("2026-11-29T02:00:00Z");
  });
  it("ofrece mañana, tarde y noche según la hora local y permite guardia explícita", () => {
    expect(defaultShift(new Date(2026, 10, 29, 8))).toBe("Mañana");
    expect(defaultShift(new Date(2026, 10, 29, 16))).toBe("Tarde");
    expect(defaultShift(new Date(2026, 10, 29, 23))).toBe("Noche");
    expect(journalInput.parse({ ...entry, shift: "Guardia" }).shift).toBe("Guardia");
  });
});