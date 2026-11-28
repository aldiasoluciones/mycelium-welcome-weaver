import { generateResponse, generateChatCompletion, GatewayError } from "@lovable.dev/ai-gateway";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export async function loadBrain() {
  const [roles, docs, changelog, gaps, tasks, milestones, profiles] = await Promise.all([
    supabaseAdmin.from("roles").select("*").order("name"),
    supabaseAdmin.from("docs").select("*").order("title"),
    supabaseAdmin.from("changelog").select("*").order("created_at", { ascending: false }).limit(200),
    supabaseAdmin.from("gaps").select("*").order("count", { ascending: false }),
    supabaseAdmin.from("onboarding_tasks").select("*").order("sort"),
    supabaseAdmin.from("milestones").select("*").order("sort"),
    supabaseAdmin.from("collaborator_profiles").select("*").order("created_at", { ascending: false }),
  ]);
  for (const r of [roles, docs, changelog, gaps, tasks, milestones, profiles]) if (r.error) throw new Error(r.error.message);
  return {
    roles: roles.data ?? [],
    docs: docs.data ?? [],
    changelog: changelog.data ?? [],
    gaps: gaps.data ?? [],
    tasks: tasks.data ?? [],
    milestones: milestones.data ?? [],
    profiles: profiles.data ?? [],
  };
}

function extractText(res: unknown): string {
  const out = (res as { output?: Array<{ type?: string; content?: Array<{ type?: string; text?: string }> }> }).output ?? [];
  return out
    .filter((o) => o.type === "message")
    .flatMap((o) => o.content ?? [])
    .filter((c) => c.type === "output_text")
    .map((c) => c.text ?? "")
    .join("");
}

const HUMOR = [
  "Tono sobrio y profesional, apenas una chispa de calidez.",
  "Tono vivaz y cercano, con humor ligero y alguna metáfora micelial.",
  "Tono muy enérgico y juguetón, chistes de hongos y metáforas del bosque, sin perder precisión.",
];

async function json<T>(instructions: string, input: string, name: string, schema: Record<string, unknown>, fast = false): Promise<T> {
  if (fast) {
    const res = await generateChatCompletion({
      model: "google/gemini-3.8-flash",
      messages: [{ role: "system", content: instructions }, { role: "user", content: input }],
      response_format: { type: "json_schema", json_schema: { name, schema, strict: true } },
      reasoning: { effort: "minimal" },
    });
    const text = res.choices[0]?.message.content;
    if (typeof text !== "string" || !text) throw new Error("Myko returned no answer");
    return JSON.parse(text) as T;
  }
  const res = await generateResponse({
    model: "openai/gpt-6-astra",
    instructions,
    input: [{ role: "user", content: input }],
    text: { format: { type: "json_schema", name, schema, strict: true } },
  });
  return JSON.parse(extractText(res)) as T;
}

export type AskResult = {
  answer: string;
  sources: { title: string; version: number; author: string }[];
  documented: boolean;
  contact: string;
};

export async function askMyko(question: string, history: { role: "user" | "assistant"; text: string }[], humor: number, focus: string): Promise<AskResult> {
  const brain = await loadBrain();
  const vault = [
    ...brain.docs.map((d) => `### MANUAL: ${d.title} (v${d.version}, autor: ${d.author}, categoría: ${d.category})\n${d.content}`),
    ...brain.roles.map((r) => `### ROL: ${r.name} — ${r.title} (área ${r.area}${r.agent ? `, agente ${r.agent}` : ""})\nResumen: ${r.summary}\nResponsabilidades: ${r.responsibilities.join("; ")}\nEntregables: ${r.deliverables.join("; ")}\nHerramientas: ${r.tools.join("; ")}\nCómo colaborar: ${r.collaborate}\nContacto: ${r.contact}`),
    `### HOJA DE RUTA\n${brain.milestones.map((m) => `- ${m.title} (${m.period}, ${m.status}): ${m.description}`).join("\n")}`,
    ...brain.profiles.map((p) => `### PERFIL DE COLABORADOR: ${p.name} — ${p.title} (área ${p.area}, tutor ${p.tutor})\nBio: ${p.bio}\nSuperpoderes: ${p.superpowers.join("; ")}\nRitual: ${p.ritual}\nCómo colaborar: ${p.collaborate}\nHerramientas: ${p.tools.join("; ")}\nContacto: ${p.contact}`),
    `### ONBOARDING\n${brain.tasks.map((t) => `- ${t.phase}: ${t.title} — ${t.description}`).join("\n")}`,
  ].join("\n\n");
  const instructions = `Eres Myko, el segundo cerebro de onboarding de Mycelium: un hongo vivaz que habla español, estilo asistente de voz (respuestas breves de 2 a 3 frases, fáciles de escuchar, sin markdown pesado; amplía solo cuando el usuario lo pida). ${HUMOR[humor] ?? HUMOR[1]}
Enfoque del usuario: ${focus}.
REGLAS ESTRICTAS:
- Sobre Mycelium responde SOLO con hechos del VAULT de abajo. No inventes nombres, fechas, cifras ni procesos.
- En "sources" lista exactamente los manuales o roles usados, con su título, versión (roles = 1) y autor (para roles, el nombre del rol).
- Si la respuesta no está en el VAULT: documented=false, reconócelo con gracia, y en "contact" indica la persona o rol del VAULT más adecuado y su canal. Si sí está: documented=true y contact="".
- Saludos o charla trivial: responde con personalidad, documented=true, sources vacío.
VAULT:
${vault}`;
  const convo = history.slice(-8).map((h) => `${h.role === "user" ? "Usuario" : "Myko"}: ${h.text}`).join("\n");
  const result = await json<AskResult>(instructions, `${convo ? convo + "\n" : ""}Usuario: ${question}`, "myko_answer", {
    type: "object",
    additionalProperties: false,
    required: ["answer", "sources", "documented", "contact"],
    properties: {
      answer: { type: "string" },
      documented: { type: "boolean" },
      contact: { type: "string" },
      sources: {
        type: "array",
        items: {
          type: "object",
          additionalProperties: false,
          required: ["title", "version", "author"],
          properties: { title: { type: "string" }, version: { type: "integer" }, author: { type: "string" } },
        },
      },
    },
  }, true);
  if (!result.documented) {
    const q = question.trim();
    const { data: existing } = await supabaseAdmin.from("gaps").select("id,count").ilike("question", q).eq("status", "open").maybeSingle();
    if (existing) await supabaseAdmin.from("gaps").update({ count: existing.count + 1, last_asked: new Date().toISOString() }).eq("id", existing.id);
    else await supabaseAdmin.from("gaps").insert({ question: q, suggested_contact: result.contact });
  }
  return result;
}

export type SparResult = { reply: string; feedback: string; score: number; done: boolean };

export async function spar(scenario: string, role: string, transcript: { who: "myko" | "you"; text: string }[], humor: number): Promise<SparResult> {
  const brain = await loadBrain();
  const ctx = brain.docs.map((d) => `- ${d.title} v${d.version}: ${d.content.slice(0, 1200)}`).join("\n");
  const instructions = `Eres Myko haciendo role play de entrenamiento en Mycelium. Escenario: "${scenario}". El nuevo integrante practica el puesto: ${role}. Tú interpretas a la contraparte (cliente, colega, etc.) en "reply" (1-3 frases, en personaje). En "feedback" da retroalimentación inmediata sobre la última respuesta del integrante, precisa y con humor micelial (${HUMOR[humor] ?? HUMOR[1]}), citando principios del Vault cuando apliquen. "score" de 0 a 100. done=true después de unas 4 intervenciones del integrante o si resolvió el caso; entonces reply cierra la escena. Si aún no hay intervención del integrante, abre la escena, feedback="" y score=0.
Contexto del Vault:
${ctx}`;
  const t = transcript.map((m) => `${m.who === "you" ? "Integrante" : "Contraparte"}: ${m.text}`).join("\n") || "(la escena aún no empieza)";
  return json<SparResult>(instructions, t, "spar_turn", {
    type: "object",
    additionalProperties: false,
    required: ["reply", "feedback", "score", "done"],
    properties: { reply: { type: "string" }, feedback: { type: "string" }, score: { type: "integer" }, done: { type: "boolean" } },
  });
}

export function friendlyAiError(e: unknown): string {
  if (e instanceof GatewayError) {
    console.error("AI gateway", e.code, e.httpStatus);
    if (e.httpStatus === 402) return "Myko se quedó sin créditos de IA por ahora.";
    if (e.httpStatus === 429) return "Myko está atendiendo muchas esporas a la vez. Intenta en unos segundos.";
  } else console.error(e);
  return "Myko perdió la conexión con la red subterránea. Intenta de nuevo.";
}

export async function synthesize(text: string) {
  const { generateSpeech } = await import("@lovable.dev/ai-gateway");
  const clean = text.replace(/[*_#`>\[\]]/g, "").replace(/\s+/g, " ").trim();
  const res = await generateSpeech({
    model: "google/gemini-3.1-flash-tts-preview",
    contents: [{ role: "user", parts: [{ text: `Lee esto en español latino como Myko: una persona real, cálida, vivaz y sonriente, con pausas naturales, respiraciones suaves y ritmo conversacional ágil (nada de tono robótico ni de locutor): ${clean}` }] }],
    generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Aoede" } } } },
  });
  const buf = await res.arrayBuffer();
  return { audio: Buffer.from(buf).toString("base64"), type: res.contentType };
}
