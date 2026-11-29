import { z } from "zod";

export const JOURNAL_CATEGORY = "Diario de turno";
export const SHIFTS = ["Mañana", "Tarde", "Noche", "Guardia"] as const;
export const OBSERVATIONS = ["Sin anomalías", "Vibración", "Fuga", "Parada", "Temperatura", "Otro"] as const;
export const journalInput = z.object({
  id: z.string().uuid(),
  occurred_at: z.iso.datetime({ offset: true }),
  shift: z.enum(SHIFTS),
  author: z.string().trim().min(1).max(100),
  profile_id: z.string().uuid().nullable(),
  asset: z.string().trim().min(1).max(120),
  observation: z.enum(OBSERVATIONS),
  activities: z.string().trim().max(2000),
  news: z.string().trim().min(1).max(2000),
  handover: z.string().trim().max(2000),
  lesson: z.string().trim().max(1000),
  shared_consent: z.literal(true),
});
export type JournalInput = z.infer<typeof journalInput>;

export function journalTitle(entry: Pick<JournalInput, "occurred_at" | "shift" | "asset">) {
  return `Diario · ${entry.occurred_at.slice(0, 10)} · ${entry.shift} · ${entry.asset}`.slice(0, 200);
}

export function journalContent(entry: JournalInput) {
  return [
    `# ${journalTitle(entry)}`,
    "REGISTRO DECLARADO EN DEMO COMPARTIDA — NO VALIDADO POR PLANTA. No es un procedimiento aprobado ni autoriza intervención o arranque.",
    `Fecha y hora declarada: ${entry.occurred_at}\nTurno: ${entry.shift}\nResponsable declarado: ${entry.author}\nActivo: ${entry.asset}\nObservación: ${entry.observation}`,
    `## Actividad registrada\n${entry.activities || "Sin actividad registrada."}`,
    `## Novedades y anomalías\n${entry.news}`,
    `## Pendientes para el relevo\n${entry.handover || "Sin pendientes registrados; esto no acredita disponibilidad del activo."}`,
    `## Lección del día\n${entry.lesson || "Sin lección registrada."}`,
  ].join("\n\n");
}

export function localDateTime(now = new Date()) {
  const shifted = new Date(now.getTime() - now.getTimezoneOffset() * 60_000);
  return shifted.toISOString().slice(0, 16);
}

export function defaultShift(now = new Date()): typeof SHIFTS[number] {
  const hour = now.getHours();
  return hour >= 6 && hour < 14 ? "Mañana" : hour >= 14 && hour < 22 ? "Tarde" : "Noche";
}