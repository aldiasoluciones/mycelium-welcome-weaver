import { describe, expect, it } from "vitest";
import { selectEvidence, vaultEvidence } from "@/lib/pulse-evidence";

describe("Vault evidence", () => {
  const doc = { id: "doc", title: "Seguridad", version: 1, author: "Equipo", content: "# Seguridad\n2. **Datos de clientes**: nunca se comparten fuera del dominio." };
  it("returns canonical quotations without trusting AI-authored citations", () => {
    const evidence = vaultEvidence([doc]);
    expect(selectEvidence(["doc:1"], evidence)).toEqual([{ id: "doc", title: "Seguridad", version: 1, author: "Equipo", quote: "2. **Datos de clientes**: nunca se comparten fuera del dominio." }]);
    expect(selectEvidence(["invented:1"], evidence)).toEqual([]);
  });
  it("never returns the forbidden social-brand references", () => {
    const evidence = vaultEvidence([{ ...doc, content: "Una referencia a LinkedIn.\nUna referencia a Instagram.\nLa faceta humana de la red." }]);
    expect(evidence.map((s) => s.quote)).toEqual(["La faceta humana de la red."]);
  });
});