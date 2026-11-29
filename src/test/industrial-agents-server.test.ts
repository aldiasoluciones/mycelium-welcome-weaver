import { beforeEach, describe, expect, it, vi } from "vitest";

const { from, completion, tables, insert } = vi.hoisted(() => ({
  from: vi.fn(), completion: vi.fn(), insert: vi.fn(), tables: {} as Record<string, unknown[]>,
}));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from } }));
vi.mock("@lovable.dev/ai-gateway", () => ({
  generateChatCompletion: completion, generateResponse: vi.fn(), GatewayError: class extends Error {},
}));
import { askMyko } from "@/lib/brain.server";
import { AGENT_IDS, agentContext } from "@/lib/agents";
import { MAINTENANCE_SAFETY } from "@/lib/maintenance";
import { journalContent, journalInput, journalTitle, JOURNAL_CATEGORY } from "@/lib/journal";

const doc = { id: "plant-doc", title: "Novedades de turno", content: "La novedad debe registrar el activo y el turno.", version: 2, author: "Responsable de planta", category: "Mantenimiento", updated_at: "2026-11-29T03:00:00Z" };
const documented = { answer: doc.content, sources: [{ title: doc.title, version: 2, author: doc.author }], documented: true, contact: "" };

beforeEach(() => {
  vi.clearAllMocks();
  for (const key of Object.keys(tables)) delete tables[key];
  tables["docs"] = [doc];
  from.mockImplementation((table: string) => {
    const result = { data: tables[table] ?? [], error: null, count: 0 };
    const chain = {
      select: vi.fn(() => chain), order: vi.fn(() => chain), limit: vi.fn(() => chain),
      eq: vi.fn(() => chain), in: vi.fn(() => chain), ilike: vi.fn(() => chain),
      maybeSingle: vi.fn(async () => ({ data: null, error: null })),
      insert,
      then: (resolve: (value: typeof result) => unknown) => Promise.resolve(result).then(resolve),
    };
    return chain;
  });
  insert.mockResolvedValue({ error: null });
  completion.mockResolvedValue({ choices: [{ message: { content: JSON.stringify(documented) } }] });
});

describe("Novedades compartidas de Al Día", () => {
  it.each(AGENT_IDS)("%s relee el Diario recién guardado y recibe sus fuentes sin tratarlo como procedimiento", async (id) => {
    await askMyko("¿Qué dejó el turno anterior?", [], 1, id);
    const entry = journalInput.parse({ id: "11111111-1111-4111-8111-111111111111", occurred_at: "2026-11-29T02:00:00Z", shift: "Noche", author: "Técnica de prueba", profile_id: null, asset: "P-DEMO", observation: "Vibración", activities: "", news: "Vibración declarada durante relevo.", handover: "Revisar registro, no reiniciar.", lesson: "", shared_consent: true });
    const journalDoc = { ...doc, title: journalTitle(entry), category: JOURNAL_CATEGORY, author: entry.author, version: 1, content: journalContent(entry) };
    tables["docs"] = [doc, journalDoc];
    const answer = { answer: "La técnica declaró vibración en P-DEMO; quedó pendiente revisar el registro.", sources: [{ title: journalDoc.title, version: 1, author: entry.author }], documented: true, contact: "" };
    completion.mockResolvedValue({ choices: [{ message: { content: JSON.stringify(answer) } }] });
    expect(await askMyko("¿Qué registró la técnica en P-DEMO?", [], 1, id)).toEqual(answer);
    const request = completion.mock.calls[1]?.[0] as { messages: { content: string }[] } | undefined;
    expect(request?.messages[0]?.content).toContain("Vibración declarada durante relevo.");
    expect(request?.messages[0]?.content).toContain("NO hechos verificados ni procedimientos aprobados");
    expect(request?.messages[0]?.content).toContain("v1, autor: Técnica de prueba");
  });

  it.each(AGENT_IDS)("%s consulta la misma evidencia y conserva las reglas de seguridad", async (id) => {
    const result = await askMyko("¿Cómo registro una novedad de mantenimiento?", [], 1, id);
    expect(result).toEqual(documented);
    const request = completion.mock.calls[0]?.[0] as { messages: { content: string }[] } | undefined;
    const instructions = request?.messages[0]?.content ?? "";
    expect(instructions).toContain(agentContext(id));
    expect(instructions).toContain(MAINTENANCE_SAFETY);
    expect(instructions).toContain(doc.content);
    expect(instructions).toContain("v2, autor: Responsable de planta");
    expect(insert).not.toHaveBeenCalled();
  });

  it("consulta de nuevo el Vault después de una actualización", async () => {
    await askMyko("¿Qué novedad tenemos?", [], 1, "myko");
    tables["docs"] = [{ ...doc, version: 3, content: "El relevo debe incluir el responsable de revisión." }];
    await askMyko("¿Qué novedad tenemos?", [], 1, "spore");
    const request = completion.mock.calls[1]?.[0] as { messages: { content: string }[] } | undefined;
    expect(request?.messages[0]?.content).toContain("v3, autor: Responsable de planta");
    expect(request?.messages[0]?.content).toContain("El relevo debe incluir el responsable de revisión.");
  });

  it.each(AGENT_IDS)("%s registra las novedades no documentadas como vacío", async (id) => {
    const gap = { answer: "No hay un contrato documentado para esa bomba.", sources: [], documented: false, contact: "" };
    completion.mockResolvedValue({ choices: [{ message: { content: JSON.stringify(gap) } }] });
    expect(await askMyko("¿Qué garantía tiene la bomba ZX-99?", [], 1, id)).toEqual(gap);
    expect(from).toHaveBeenCalledWith("gaps");
    expect(insert).toHaveBeenCalledWith({ question: "¿Qué garantía tiene la bomba ZX-99?", suggested_contact: "" });
  });
});