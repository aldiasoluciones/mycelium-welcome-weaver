export const SENSORY_MODES = [
  { id: "standard", name: "Estándar bioluminiscente", detail: "Voz y movimiento orgánico." },
  { id: "calm", name: "Foco calmo", detail: "Sin movimiento, resplandores ni audio automático." },
  { id: "contrast", name: "Alto contraste", detail: "Texto y bordes reforzados, foco bien visible." },
  { id: "visual", name: "Visual sin audio", detail: "Preguntas y respuestas por escrito, sin reproducción de voz." },
] as const;

export type SensoryMode = (typeof SENSORY_MODES)[number]["id"];
export type TextSize = "normal" | "large" | "larger";
export type SensoryPreferences = { mode: SensoryMode; textSize: TextSize; typography?: "readable" | "brand" };
export const SENSORY_STORAGE_KEY = "mycelium:sensory:v1";
export const DEFAULT_SENSORY: SensoryPreferences = { mode: "standard", textSize: "normal" };

export function parseSensoryPreferences(raw: string | null): SensoryPreferences | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== "object" || value === null) return null;
    const mode = "mode" in value ? value.mode : null;
    const textSize = "textSize" in value ? value.textSize : null;
    if (mode !== "standard" && mode !== "calm" && mode !== "contrast" && mode !== "visual") return null;
    if (textSize !== "normal" && textSize !== "large" && textSize !== "larger") return null;
    const typography = "typography" in value ? value.typography : undefined;
    if (typography !== undefined && typography !== "readable" && typography !== "brand") return null;
    return { mode, textSize, ...(typography === undefined ? {} : { typography }) };
  } catch { return null; }
}

export function usesReadableFont(preferences: SensoryPreferences) {
  return preferences.typography ? preferences.typography === "readable" : preferences.mode === "calm" || preferences.mode === "contrast";
}

export function sensoryBehavior(mode: SensoryMode, systemReducedMotion: boolean) {
  return {
    audioAllowed: mode !== "calm" && mode !== "visual",
    reducedMotion: mode === "calm" || systemReducedMotion,
    highContrast: mode === "contrast",
  };
}