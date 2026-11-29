import { describe, expect, it } from "vitest";
import { easyReadingInput, validateEasyReading } from "@/lib/easy-reading";

const original = "Pide aprobación antes de ofrecer descuentos. El máximo es 10%. No aplica a renovaciones.";
const points = [
  { text: "Pide aprobación primero.", quote: "Pide aprobación antes de ofrecer descuentos." },
  { text: "El descuento máximo es 10%.", quote: "El máximo es 10%." },
  { text: "No se aplica a renovaciones.", quote: "No aplica a renovaciones." },
];
describe("Lectura fácil", () => {
  it("requires exactly three supported points", () => {
    expect(validateEasyReading({ points }, original).points).toHaveLength(3);
    expect(() => validateEasyReading({ points: points.slice(0, 2) }, original)).toThrow();
    expect(() => validateEasyReading({ points: [...points, points[0]] }, original)).toThrow();
  });
  it("rejects evidence that is not a literal part of the original", () => {
    expect(() => validateEasyReading({ points: points.map((point, index) => index === 1 ? { ...point, quote: "El máximo es 20%." } : point) }, original)).toThrow();
  });
  it("requires a document identity and its concrete version", () => {
    expect(easyReadingInput.safeParse({ kind: "doc", id: "27f2c7f7-d4c9-48b9-9ae3-690f51b58298", version: 3 }).success).toBe(true);
    expect(easyReadingInput.safeParse({ kind: "doc", id: "27f2c7f7-d4c9-48b9-9ae3-690f51b58298", version: 0 }).success).toBe(false);
  });
});