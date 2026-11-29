import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { MAX_CHAT_HISTORY, MAX_CHAT_MESSAGE_LENGTH } from "@/lib/chat-history";
import { easyReadingInput } from "@/lib/easy-reading";
import { agentIdSchema } from "@/lib/agents";
import { journalInput, journalContent } from "@/lib/journal";

export const saveJournal = createServerFn({ method: "POST" })
  .inputValidator((input) => journalInput.parse(input))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const result = await supabaseAdmin.rpc("save_shift_journal", { p_entry: data, p_content: journalContent(data) });
    if (result.error) throw new Error(result.error.message);
    return z.object({ id: z.string().uuid(), doc_id: z.string().uuid(), repeated: z.number().int(), pulse_id: z.string().uuid().nullable() }).parse(result.data);
  });

export const easyReading = createServerFn({ method: "POST" })
  .inputValidator((input) => easyReadingInput.parse(input))
  .handler(async ({ data }) => {
    const { simplifyReading, friendlyAiError } = await import("./brain.server");
    try { return { ok: true as const, result: await simplifyReading(data) }; }
    catch (error) { return { ok: false as const, error: friendlyAiError(error) }; }
  });

export const getBrain = createServerFn({ method: "GET" }).handler(async () => {
  const { loadBrain } = await import("./brain.server");
  return loadBrain();
});

export const ask = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      question: z.string().min(1).max(1000),
      history: z.array(z.object({ role: z.enum(["user", "assistant"]), text: z.string().max(MAX_CHAT_MESSAGE_LENGTH) })).max(MAX_CHAT_HISTORY),
      humor: z.number().int().min(0).max(2),
      agent: agentIdSchema,
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const { askMyko, friendlyAiError } = await import("./brain.server");
    try {
      return { ok: true as const, result: await askMyko(data.question, data.history, data.humor, data.agent) };
    } catch (e) {
      return { ok: false as const, error: friendlyAiError(e) };
    }
  });

export const sparTurn = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      scenario: z.string().max(500),
      role: z.string().max(200),
      humor: z.number().int().min(0).max(2),
      transcript: z.array(z.object({ who: z.enum(["myko", "you"]), text: z.string().max(3000) })).max(30),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const { spar, friendlyAiError } = await import("./brain.server");
    try {
      return { ok: true as const, result: await spar(data.scenario, data.role, data.transcript, data.humor) };
    } catch (e) {
      return { ok: false as const, error: friendlyAiError(e) };
    }
  });

const meta = { author: z.string().min(1).max(100), reason: z.string().min(1).max(500) };

export const saveDoc = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({ id: z.string().uuid().optional(), title: z.string().min(1).max(200), category: z.string().min(1).max(60), content: z.string().max(50000), ...meta }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    let id = data.id;
    let version = 1;
    if (id) {
      const { data: cur, error } = await supabaseAdmin.from("docs").select("version").eq("id", id).single();
      if (error) throw new Error(error.message);
      version = cur.version + 1;
      const u = await supabaseAdmin.from("docs").update({ title: data.title, category: data.category, content: data.content, version, author: data.author, updated_at: new Date().toISOString() }).eq("id", id);
      if (u.error) throw new Error(u.error.message);
    } else {
      const ins = await supabaseAdmin.from("docs").insert({ title: data.title, category: data.category, content: data.content, author: data.author }).select("id").single();
      if (ins.error) throw new Error(ins.error.message);
      id = ins.data.id;
    }
    await supabaseAdmin.from("changelog").insert({ entity_type: "doc", entity_id: id, entity_title: data.title, author: data.author, reason: data.reason, version });
    return { id, version };
  });

export const saveRole = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      id: z.string().uuid().optional(),
      name: z.string().min(1).max(120), title: z.string().min(1).max(120), area: z.string().max(60), agent: z.string().max(60),
      summary: z.string().max(2000), responsibilities: z.array(z.string().max(300)).max(30), deliverables: z.array(z.string().max(300)).max(30),
      tools: z.array(z.string().max(100)).max(30), collaborate: z.string().max(2000), contact: z.string().max(200), ...meta,
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { id, author, reason, ...row } = data;
    const payload = { ...row, agent: row.agent || null, updated_at: new Date().toISOString() };
    const res = id
      ? await supabaseAdmin.from("roles").update(payload).eq("id", id).select("id").single()
      : await supabaseAdmin.from("roles").insert(payload).select("id").single();
    if (res.error) throw new Error(res.error.message);
    await supabaseAdmin.from("changelog").insert({ entity_type: "role", entity_id: res.data.id, entity_title: `${data.name} — ${data.title}`, author, reason });
    return { id: res.data.id };
  });

export const toggleTask = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid(), done: z.boolean() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const r = await supabaseAdmin.from("onboarding_tasks").update({ done: data.done }).eq("id", data.id);
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

export const resolveGap = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const r = await supabaseAdmin.from("gaps").update({ status: "resolved" }).eq("id", data.id);
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

export const saveProfile = createServerFn({ method: "POST" })
  .inputValidator((d) =>
    z.object({
      name: z.string().min(1).max(120), title: z.string().max(120), area: z.string().max(60), avatar: z.string().max(16), vibe: z.string().max(200),
      bio: z.string().max(1000), superpowers: z.array(z.string().max(100)).max(10), ritual: z.string().max(500), collaborate: z.string().max(500),
      tools: z.array(z.string().max(100)).max(15), contact: z.string().max(200), tutor: z.string().max(60),
    }).parse(d),
  )
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const ins = await supabaseAdmin.from("collaborator_profiles").insert(data).select("id").single();
    if (ins.error) throw new Error(ins.error.message);
    await supabaseAdmin.from("changelog").insert({ entity_type: "profile", entity_id: ins.data.id, entity_title: `${data.name} — ${data.title}`, author: data.name, reason: "Nuevo nodo en la red: perfil activado con Myko" });
    await supabaseAdmin.from("onboarding_tasks").update({ done: true }).eq("title", "Activa tu perfil de colaborador");
    return { id: ins.data.id };
  });

export const speakText = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ text: z.string().min(1).max(1500) }).parse(d))
  .handler(async ({ data }) => {
    const { synthesize } = await import("./brain.server");
    try {
      return { ok: true as const, ...(await synthesize(data.text)) };
    } catch (e) {
      console.error("tts", e);
      return { ok: false as const };
    }
  });

export const createPulse = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ situation: z.string().trim().min(8).max(1000), area: z.string().max(60) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const row = await supabaseAdmin.from("friction_pulses").insert({ title: data.situation.slice(0, 90), ...data, origin: "manual" }).select("id").single();
    if (row.error) throw new Error(row.error.message);
    return { id: row.data.id };
  });

export const analyzePulse = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid() }).parse(d))
  .handler(async ({ data }) => {
    const { analyzeFrictionPulse, friendlyAiError } = await import("./brain.server");
    try { return { ok: true as const, ...(await analyzeFrictionPulse(data.id)) }; }
    catch (e) { return { ok: false as const, error: friendlyAiError(e) }; }
  });

export const decidePulse = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ id: z.string().uuid(), action: z.enum(["resolved", "dismissed"]) }).parse(d))
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const r = await supabaseAdmin.rpc("decide_friction_pulse", { p_id: data.id, p_action: data.action });
    if (r.error) throw new Error(r.error.message);
    return { ok: true };
  });

export const scanFriction = createServerFn({ method: "POST" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const gaps = await supabaseAdmin.from("gaps").select("id,question,count").eq("status", "open").gte("count", 2).order("count", { ascending: false }).limit(3);
  if (gaps.error) throw new Error(gaps.error.message);
  if (!gaps.data.length) return { found: 0 };
  const rows = gaps.data.map((g) => ({ title: `Duda recurrente · ${g.count} consultas`, situation: g.question, area: "General", origin: "radar", gap_id: g.id }));
  const r = await supabaseAdmin.from("friction_pulses").upsert(rows, { onConflict: "gap_id", ignoreDuplicates: true }).select("id");
  if (r.error) throw new Error(r.error.message);
  return { found: r.data.length };
});
