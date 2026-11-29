import { z } from "zod";

export const careCheckSchema = z.object({
  rest: z.enum(["good", "mixed", "poor"]),
  body: z.enum(["good", "mixed", "poor"]),
  attention: z.enum(["good", "mixed", "poor"]),
});
export type CareCheck = z.infer<typeof careCheckSchema>;

export function careResult(check: CareCheck) {
  const values = Object.values(check);
  if (values.includes("poor")) return { level: "support", title: "Tu cuidado va primero", message: "Si la fatiga o el malestar afectan tu atención, detén la tarea de forma segura y comunícalo al responsable de turno. Solicita apoyo antes de continuar." } as const;
  if (values.includes("mixed")) return { level: "pause", title: "Un momento para recuperar", message: "Busca una zona segura para hacer una pausa. Si el malestar persiste o empeora, comunícalo al responsable de turno." } as const;
  return { level: "well", title: "Gracias por escucharte", message: "Mantén tus pausas y sigue los procedimientos de planta. Este chequeo no determina tu aptitud ni autoriza tareas." } as const;
}

export const CARE_BREAKS = [
  { id: "body", title: "Soltar la postura", seconds: 60, steps: ["Ubícate en una zona segura, lejos de equipos en movimiento.", "Adopta una posición cómoda, sentado o de pie. Relaja manos y hombros sin forzar movimientos.", "Cambia suavemente de postura si te resulta cómodo. Detente ante dolor, mareo o incomodidad."] },
  { id: "senses", title: "Descanso visual y auditivo", seconds: 60, steps: ["Sal de la zona de ruido siguiendo las indicaciones de planta. No retires protección donde sea obligatoria.", "Si te resulta cómodo, aparta la mirada de la pantalla hacia un punto lejano.", "Descansa sin perder atención a las alarmas. Puedes hacer la pausa sin movimientos ni audio."] },
  { id: "shift", title: "Cerrar el turno", seconds: 90, steps: ["Deja la tarea en condición segura y completa el relevo según el procedimiento aprobado.", "Toma un momento en una zona segura para relajar la postura, sin estiramientos forzados.", "Identifica si necesitas apoyo o descanso antes de tu siguiente actividad."] },
] as const;

export function parsePrivateCare(raw: string | null): CareCheck | null {
  if (!raw) return null;
  try { const result = careCheckSchema.safeParse(JSON.parse(raw)); return result.success ? result.data : null; }
  catch { return null; }
}