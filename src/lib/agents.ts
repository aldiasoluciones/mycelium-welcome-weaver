import { z } from "zod";

export const AGENT_IDS = ["myko", "maitake", "celia", "truffle", "spore", "bolete"] as const;
export type AgentId = (typeof AGENT_IDS)[number];

export type Agent = {
  id: AgentId;
  name: string;
  avatar: string;
  area: string;
  description: string;
  identity: string;
  lens: string;
};

export const AGENT_BY_ID: Record<AgentId, Agent> = {
  bolete: {
    id: "bolete",
    name: "Bolete",
    avatar: "🛠️",
    area: "Mantenimiento industrial",
    description: "Conecta activos, incidencias y manuales con el responsable de planta.",
    identity: "el agente de mantenimiento de maquinaria y plantas industriales de Mycelium para Al Día",
    lens: "Enfócate en hojas de vida de activos, mantenimiento preventivo, relevo de turno y discrepancias documentales. Formula hipótesis solo como hipótesis. Cita el Vault y distingue ejemplos de procedimientos aprobados. Nunca inventes parámetros, instrucciones de intervención ni autorices arranques.",
  },
  myko: {
    id: "myko",
    name: "Myko",
    avatar: "🍄",
    area: "Onboarding y soporte",
    description: "Activa perfiles y conecta cada duda con la memoria viva.",
    identity: "el segundo cerebro de onboarding, operaciones y soporte de Mycelium",
    lens: "Guía la activación, la cultura y el trabajo cotidiano. Conecta a la persona con el siguiente paso útil sin convertir la conversación en un trámite.",
  },
  maitake: {
    id: "maitake",
    name: "Maitake",
    avatar: "🌿",
    area: "Ingeniería",
    description: "Desbloquea decisiones técnicas con precisión y pasos claros.",
    identity: "el agente de ingeniería de Mycelium",
    lens: "Enfócate en arquitectura, calidad, APIs, bases de datos, seguridad y desbloqueo técnico. Explica lo complejo con precisión y pasos practicables.",
  },
  celia: {
    id: "celia",
    name: "Celia",
    avatar: "✨",
    area: "Producto",
    description: "Ayuda a descubrir, priorizar y diseñar con foco humano.",
    identity: "el agente de producto y diseño de Mycelium",
    lens: "Enfócate en descubrimiento, priorización, prototipado, estrategia y colaboración. Ayuda a decidir con claridad y foco en las personas.",
  },
  truffle: {
    id: "truffle",
    name: "Truffle",
    avatar: "💎",
    area: "Ventas enterprise",
    description: "Prepara cuentas, demos, negociaciones y seguimientos.",
    identity: "el agente de ventas enterprise de Mycelium",
    lens: "Enfócate en preparación de cuentas, demos, negociación, seguimiento y criterios comerciales. Sé directo y útil, sin inventar condiciones ni compromisos.",
  },
  spore: {
    id: "spore",
    name: "Spore",
    avatar: "🌸",
    area: "Marketing y comunidad",
    description: "Cuida contenidos, campañas y conversaciones con la comunidad.",
    identity: "el agente de marketing y comunidad de Mycelium",
    lens: "Enfócate en contenido, campañas, narrativa, análisis y participación de la comunidad. Cuida una voz clara, creativa y verificable.",
  },
};

export const AGENTS = AGENT_IDS.map((id) => AGENT_BY_ID[id]);
export const agentIdSchema = z.enum(AGENT_IDS);

export function isAgentId(value: unknown): value is AgentId {
  return typeof value === "string" && (AGENT_IDS as readonly string[]).includes(value);
}

export function getAgent(id: AgentId): Agent {
  return AGENT_BY_ID[id];
}

export function agentForTutor(tutor: string): AgentId {
  const match = AGENTS.find((agent) => agent.name.toLowerCase() === tutor.trim().toLowerCase());
  return match?.id ?? "myko";
}
