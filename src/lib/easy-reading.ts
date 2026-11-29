import { z } from "zod";

export const easyReadingInput = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("doc"), id: z.string().uuid(), version: z.number().int().positive() }),
  z.object({ kind: z.literal("answer"), text: z.string().trim().min(1).max(12000) }),
]);
export type EasyReadingInput = z.infer<typeof easyReadingInput>;

const readingSchema = z.object({ points: z.array(z.object({ text: z.string().trim().min(1).max(500), quote: z.string().trim().min(1).max(1200) })).length(3) });

/** Never accept an unsupported paraphrase or a partial, padded result. */
export function validateEasyReading(value: unknown, original: string) {
  const result = readingSchema.parse(value);
  if (!result.points.every((point) => original.includes(point.quote))) throw new Error("No se pudo verificar la lectura con el original.");
  return result;
}