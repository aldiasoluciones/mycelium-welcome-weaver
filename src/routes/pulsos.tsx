import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { ArrowRight, Check, GitBranch, History, Loader2, Radar, ScanLine, Send, NotebookPen } from "lucide-react";
import { toast } from "sonner";
import { brainQuery } from "@/lib/brain-query";
import { analyzePulse, createPulse, decidePulse, scanFriction } from "@/lib/brain.functions";
import { priorityPulses, type Pulse } from "@/lib/pulses";
import { INDUSTRIAL_AREA } from "@/lib/maintenance";
import { seo } from "@/lib/seo";
import { PulseCard, pulseOrigin, pulseStatus } from "@/components/brain/PulseCard";
import { PulseNetwork } from "@/components/brain/PulseNetwork";
import { PulseDetail } from "@/components/brain/PulseDetail";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/pulsos")({
  head: () => seo("Pulsos del Bosque", "Radar de fricción de Mycelium: situaciones, respuestas con citas vigentes del Vault y revisión humana trazable."),
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Pulsos,
});

function Pulsos() {
  const { data } = useSuspenseQuery(brainQuery);
  const qc = useQueryClient();
  const analyze = useServerFn(analyzePulse);
  const create = useServerFn(createPulse);
  const decide = useServerFn(decidePulse);
  const scan = useServerFn(scanFriction);
  const [selected, setSelected] = useState<string>();
  const [view, setView] = useState("priority");
  const [situation, setSituation] = useState("");
  const [area, setArea] = useState(INDUSTRIAL_AREA);
  const [filter, setFilter] = useState(INDUSTRIAL_AREA);
  const invalidate = () => qc.invalidateQueries({ queryKey: ["brain"] });

  const analysis = useMutation({
    mutationFn: (id: string) => analyze({ data: { id } }),
    onSuccess: async (r) => { await invalidate(); if (!r.ok) toast.error(r.error); },
    onError: () => toast.error("No se pudo analizar la señal. Tu situación sigue guardada."),
  });
  const creation = useMutation({
    mutationFn: () => create({ data: { situation: situation.trim(), area } }),
    onSuccess: async (r) => { setSituation(""); setView("priority"); setFilter("Todas"); await invalidate(); setSelected(r.id); analysis.mutate(r.id); },
    onError: () => toast.error("No se pudo guardar la situación. Intenta de nuevo."),
  });
  const decision = useMutation({
    mutationFn: (v: { id: string; action: "resolved" | "dismissed" }) => decide({ data: v }),
    onSuccess: async (_, v) => { await invalidate(); toast.success(v.action === "resolved" ? "Resolución registrada en la bitácora." : "Señal descartada."); },
    onError: async () => { await invalidate(); toast.error("No se pudo confirmar. Reanaliza la señal para comprobar que su fuente sigue vigente."); },
  });
  const scanning = useMutation({
    mutationFn: () => scan(),
    onSuccess: async (r) => { await invalidate(); toast.success(r.found ? `${r.found} nuevas señales recurrentes.` : "No hay nuevas dudas recurrentes."); },
    onError: () => toast.error("No se pudieron revisar las dudas recurrentes."),
  });
  const filtered = data.pulses.filter((p) => filter === "Todas" || p.area === filter);
  const active = priorityPulses(filtered);
  const history = filtered.filter((p) => ["resolved", "dismissed"].includes(p.status));
  const pulse = data.pulses.find((p) => p.id === selected);
  const open = (p: Pulse) => { setSelected(p.id); if (p.status === "pending" && !analysis.isPending) analysis.mutate(p.id); };

  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <div><p className="flex items-center gap-2 text-xs text-spore"><GitBranch className="size-4" />AL DÍA · POWERED BY ALJ</p><h1 className="mt-3 font-display text-3xl sm:text-4xl">El Radar</h1><p className="mt-2 text-sm text-muted-foreground">Pulsos del Bosque · Novedades entre turnos</p></div>
        <div className="flex flex-wrap gap-2"><Button asChild><Link to="/diario" search={{ nuevo: true }}><NotebookPen />Registrar relevo</Link></Button><Button variant="outline" disabled={scanning.isPending} onClick={() => scanning.mutate()}>{scanning.isPending ? <Loader2 className="animate-spin" /> : <ScanLine />}Revisar recurrencias</Button></div>
      </header>

      <section className="grid items-center gap-4 border-b py-7 sm:grid-cols-[0.8fr_1.2fr]">
        <div><p className="font-display text-6xl sm:text-7xl">{data.pulseStats.resolved.toString().padStart(2, "0")}<span className="ml-3 inline-flex align-middle text-spore"><Check className="size-6" /></span></p><p className="mt-2 text-sm">Respuestas revisadas desde el Vault</p><p className="mt-2 text-xs text-muted-foreground">{data.pulseStats.demoResolved} de demo · {data.pulseStats.pending} por revisar</p></div>
        <PulseNetwork pulses={active} resolved={data.pulseStats.resolved} onSelect={open} />
      </section>

      <section className="py-7">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-1" role="tablist" aria-label="Vista de señales">
            <Button role="tab" aria-selected={view === "priority"} variant={view === "priority" ? "secondary" : "ghost"} onClick={() => setView("priority")}><Radar />Prioridad</Button>
            <Button role="tab" aria-selected={view === "history"} variant={view === "history" ? "secondary" : "ghost"} onClick={() => setView("history")}><History />Historial</Button>
          </div>
          <Select value={filter} onValueChange={setFilter}><SelectTrigger className="w-44" aria-label="Filtrar área"><SelectValue /></SelectTrigger><SelectContent>{["Todas", ...new Set(data.pulses.map((p) => p.area))].map((a) => <SelectItem key={a} value={a}>{a === "Todas" ? "Todas las áreas" : a}</SelectItem>)}</SelectContent></Select>
        </div>
        {view === "priority" ? <>
          <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span className="h-px w-6 bg-amber" />Solo las tres próximas señales. Sin ruido.</div>
          {active.length ? <div className="grid gap-4 lg:grid-cols-3">{active.map((p, i) => <PulseCard key={p.id} pulse={p} index={i} busy={analysis.isPending && analysis.variables === p.id} onOpen={open} />)}</div> : <div className="flex flex-col items-center gap-3 border-y py-12 text-center"><Check className="size-8 text-spore" /><h2 className="font-display text-2xl">El bosque está en calma</h2><p className="text-sm text-muted-foreground">No hay señales pendientes en esta área.</p></div>}
        </> : <div className="divide-y border-y">{history.length ? history.map((p) => <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 py-4"><div className="min-w-0 flex-1"><p className="break-words text-sm">{p.title}</p><p className="mt-1 text-xs text-muted-foreground">{pulseStatus[p.status]} · {pulseOrigin[p.origin]} · {p.resolved_at ? new Date(p.resolved_at).toLocaleDateString("es") : ""}</p></div><Button variant="ghost" size="sm" onClick={() => open(p)}>Ver decisión <ArrowRight /></Button></div>) : <p className="py-10 text-sm text-muted-foreground">Todavía no hay decisiones registradas.</p>}</div>}
      </section>

      <section className="mt-4 border-t py-8">
        <div className="grid gap-6 md:grid-cols-[0.8fr_1.2fr]">
          <div><p className="text-xs text-amber">UNA SITUACIÓN REAL</p><h2 className="mt-3 font-display text-3xl">Antes de interrumpir,<br />pregunta al bosque.</h2><p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">¿Una duda, un bloqueo o una regla que parece haber cambiado?</p></div>
          <form onSubmit={(e) => { e.preventDefault(); if (situation.trim().length >= 8 && !creation.isPending && !analysis.isPending) creation.mutate(); }} className="space-y-3">
            <label htmlFor="pulse-situation" className="text-sm">¿Qué está pasando?</label>
            <Textarea id="pulse-situation" value={situation} onChange={(e) => setSituation(e.target.value)} placeholder="La bomba tiene dos frecuencias de lubricación distintas y falta el manual vigente del fabricante…" maxLength={1000} rows={4} className="bg-card" required minLength={8} />
            <div className="flex flex-wrap items-center justify-between gap-3"><Select value={area} onValueChange={setArea}><SelectTrigger className="w-64 max-w-full" aria-label="Área de la situación"><SelectValue /></SelectTrigger><SelectContent>{[INDUSTRIAL_AREA, "General", "Ventas", "Ingeniería", "Operaciones", "Cultura", "Marketing"].map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent></Select><Button type="submit" disabled={situation.trim().length < 8 || creation.isPending || analysis.isPending}>{creation.isPending ? <Loader2 className="animate-spin" /> : <Send />}Crear señal</Button></div>
          </form>
        </div>
      </section>
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t pt-5 text-xs text-muted-foreground"><p>Demo compartida · Sin sensores ni fuentes externas conectadas. Revisar una señal no autoriza una intervención o un arranque.</p><Button variant="link" size="sm" asChild><Link to="/bitacora">Bitácora de decisiones <ArrowRight /></Link></Button></footer>
      <PulseDetail pulse={pulse} docs={data.docs} analyzing={analysis.isPending && analysis.variables === selected} deciding={decision.isPending} onClose={() => setSelected(undefined)} onAnalyze={(p) => analysis.mutate(p.id)} onDecide={(p, action) => decision.mutate({ id: p.id, action })} />
    </div>
  );
}