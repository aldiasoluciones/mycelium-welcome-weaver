import { beforeEach, expect, it, vi } from "vitest";

const { single, response, from } = vi.hoisted(() => ({ single: vi.fn(), response: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client.server", () => ({ supabaseAdmin: { from } }));
vi.mock("@lovable.dev/ai-gateway", () => ({ generateResponse: response, generateChatCompletion: vi.fn(), GatewayError: class extends Error {} }));
import { simplifyReading } from "@/lib/brain.server";

const input = { kind: "doc" as const, id: "27f2c7f7-d4c9-48b9-9ae3-690f51b58298", version: 3 };
const content = "Pide aprobación. El máximo es 10%. No aplica a renovaciones.";
const points = [
  { text: "Pide aprobación.", quote: "Pide aprobación." },
  { text: "El máximo es 10%.", quote: "El máximo es 10%." },
  { text: "No aplica a renovaciones.", quote: "No aplica a renovaciones." },
];
beforeEach(() => {
  vi.clearAllMocks();
  from.mockReturnValue({ select: () => ({ eq: () => ({ single }) }) });
  single.mockResolvedValue({ data: { version: 3, content }, error: null });
  response.mockResolvedValue({ output: [{ type: "message", content: [{ type: "output_text", text: JSON.stringify({ points }) }] }] });
});

it("returns three validated points without writing any document", async () => {
  expect(await simplifyReading(input)).toEqual({ points });
  expect(from).toHaveBeenCalledTimes(2);
  expect(from).toHaveBeenCalledWith("docs");
});
it("rejects an outdated document before generating", async () => {
  single.mockResolvedValue({ data: { version: 4, content }, error: null });
  await expect(simplifyReading(input)).rejects.toThrow("versión actual");
  expect(response).not.toHaveBeenCalled();
});
it("rejects a document changed while the summary was being generated", async () => {
  single.mockResolvedValueOnce({ data: { version: 3, content }, error: null }).mockResolvedValueOnce({ data: { version: 4, content }, error: null });
  await expect(simplifyReading(input)).rejects.toThrow("durante la lectura");
});