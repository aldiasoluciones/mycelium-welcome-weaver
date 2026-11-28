import { describe, expect, it } from "vitest";
import { speechChunks } from "@/lib/speech-chunks";

describe("neural speech preparation", () => {
  it("keeps sentence order while preparing a short first audio", () => {
    const first = "El Vault conserva las reglas de Mycelium.";
    const rest = "Cada respuesta debe citar el manual, su versión y su autor.";
    expect(speechChunks(`${first} ${rest}`)).toEqual([first, rest]);
  });
  it("never splits a short response or loses its punctuation", () => {
    expect(speechChunks("¡Hola, Lucía!")).toEqual(["¡Hola, Lucía!"]);
  });
});
