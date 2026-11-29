export type ProfileDraft = {
  name: string;
  title: string;
  area: string;
  avatar: string;
  vibe: string;
  superpowers: string[];
  ritual: string;
  collaborate: string;
  tools: string[];
  contact: string;
};

export const EMPTY_PROFILE: ProfileDraft = {
  name: "",
  title: "",
  area: "",
  avatar: "🍄",
  vibe: "",
  superpowers: [],
  ritual: "",
  collaborate: "",
  tools: [],
  contact: "",
};

export const PROFILE_STEPS = ["Identidad", "Tu lugar en la red", "Faceta profesional", "Faceta humana"] as const;

export const TUTORS: Record<string, string> = {
  "Mantenimiento industrial": "Bolete",
  Ingeniería: "Maitake",
  Producto: "Celia",
  Ventas: "Truffle",
  Marketing: "Spore",
  "Operaciones y Soporte": "Myko",
};

export const AVATARS = ["🍄", "🌱", "🌿", "🌲", "🦔", "🐌", "🦋", "🌙"];

export const AREA_SUGGESTIONS: Record<string, { superpowers: string[]; tools: string[] }> = {
  "Mantenimiento industrial": {
    superpowers: ["Planificación preventiva", "Registro de incidencias", "Relevo de turno", "Gestión de activos"],
    tools: ["Manuales de fabricante", "Órdenes de trabajo", "Historial de activos", "Lista de verificación"],
  },
  Ingeniería: {
    superpowers: ["Desarrollo web", "APIs", "Bases de datos", "Revisión técnica"],
    tools: ["Editor de código", "Control de versiones", "Consola", "Documentación"],
  },
  Producto: {
    superpowers: ["Descubrimiento", "Priorización", "Prototipado", "Estrategia"],
    tools: ["Tablero de producto", "Diseño colaborativo", "Analítica", "Documentación"],
  },
  Ventas: {
    superpowers: ["Negociación enterprise", "Prospección", "Demos", "Seguimiento"],
    tools: ["CRM", "Correo de trabajo", "Tablero comercial", "Agenda"],
  },
  Marketing: {
    superpowers: ["Contenido", "Campañas", "Comunidad", "Análisis"],
    tools: ["Calendario editorial", "Analítica", "Automatización", "Diseño"],
  },
  "Operaciones y Soporte": {
    superpowers: ["Soporte", "Coordinación", "Mejora de procesos", "Documentación"],
    tools: ["Mesa de ayuda", "Base de conocimiento", "Tablero operativo", "Agenda"],
  },
};

export function canContinueProfile(step: number, profile: ProfileDraft): boolean {
  if (step === 0) return Boolean(profile.name.trim() && profile.title.trim());
  if (step === 1) return Boolean(profile.area && profile.avatar);
  return step === 2 || step === 3;
}

export function toggleChoice(items: string[], choice: string, limit: number): string[] {
  if (items.includes(choice)) return items.filter((item) => item !== choice);
  return items.length >= limit ? items : [...items, choice];
}
