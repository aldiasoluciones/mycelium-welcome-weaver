import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Send, RotateCcw, Briefcase, Wrench, FileText, LifeBuoy } from "lucide-react";
import { sparTurn } from "@/lib/brain.functions";
import { seo } from "@/lib/seo";
import { PageHeader } from "@/components/brain/AppSidebar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { MAINTENANCE_SCENARIOS } from "@/lib/maintenance";

export const Route = createFileRoute("/simulador")({
  head: () => seo("Prácticas de mantenimiento · Al Día", "Ensaya el relevo, las discrepancias documentales y la comunicación segura de incidencias industriales."),
  component: Simulator,
});

const SCENARIOS = [
  ...MAINTENANCE_SCENARIOS.map((scenario) => ({ ...scenario, icon: Wrench })),
  { icon: Briefcase, role: "Ventas (Truffle)", title: "Cliente enterprise exigente", scenario: "Un director de operaciones de una empresa grande quiere una demo mañana y pregunta por la seguridad de sus datos." },
  { icon: Wrench, role: "Ingeniería (Maitake)", title: "Bloqueo técnico", scenario: "Un conector MCP de Google Workspace falla en producción desde hace 3 horas y un colega te pide ayuda." },
  { icon: FileText, role: "Cualquier rol", title: "Documentar una regla", scenario: "Tu líder te pide registrar en el Vault una nueva regla que reemplaza a otra anterior." },
  { icon: LifeBuoy, role: "Soporte", title: "Cliente frustrado por WhatsApp", scenario: "Un cliente escribe molesto por WhatsApp porque su agente dejó de responder." },
];

type Line = { who: "myko" | "you"; text: string; feedback?: string; score?: number };

function Simulator() {
  const [pick, setPick] = useState<(typeof SCENARIOS)[number] | null>(null);
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");
  const fn = useServerFn(sparTurn);
  const m = useMutation({
    mutationFn: fn,
    onSuccess: (res) => {
      if (!res.ok) { setError(res.error); return; }
      const r = res.result;
      setLines((l) => {
        const copy = [...l];
        const last = copy[copy.length - 1];
        if (last && last.who === "you" && r.feedback) copy[copy.length - 1] = { ...last, feedback: r.feedback, score: r.score };
        return [...copy, { who: "myko", text: r.reply }];
      });
      setDone(r.done);
    },
    onError: () => setError("Myko perdió el hilo. Intenta de nuevo."),
  });

  const start = (s: (typeof SCENARIOS)[number]) => {
    setPick(s); setLines([]); setDone(false); setError("");
    m.mutate({ data: { scenario: s.scenario, role: s.role, humor: 1, transcript: [] } });
  };
  const reply = () => {
    if (!pick || !input.trim()) return;
    const next = [...lines, { who: "you" as const, text: input.trim() }];
    setLines(next); setInput(""); setError("");
    m.mutate({ data: { scenario: pick.scenario, role: pick.role, humor: 1, transcript: next.map(({ who, text }) => ({ who, text })) } });
  };
  const scores = lines.filter((l) => l.score !== undefined).map((l) => l.score ?? 0);
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length) : 0;

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader kicker="Al Día / Prácticas de planta" title="Simulador de mantenimiento">Casos ficticios · No sustituyen capacitación, permisos ni procedimientos aprobados de planta.</PageHeader>
      {!pick ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {SCENARIOS.map((s) => (
            <Button variant="outline" key={s.title} type="button" onClick={() => start(s)} className="block h-auto whitespace-normal rounded-lg p-6 text-left">
              <s.icon className="size-6 text-amber" />
              <p className="mt-4 font-display text-2xl">{s.title}</p>
              <p className="text-xs uppercase tracking-wider text-spore">{s.role}</p>
              <p className="mt-2 text-sm text-muted-foreground">{s.scenario}</p>
            </Button>
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4 rounded-2xl glass p-4">
            <div className="min-w-0 flex-1"><p className="font-display text-xl">{pick.title}</p><p className="text-sm text-muted-foreground">{pick.scenario}</p></div>
            <div className="w-40"><p className="text-xs text-muted-foreground">Puntaje promedio</p><p className="font-display text-2xl text-spore">{avg}</p><Progress value={avg} /></div>
            <Button variant="outline" size="sm" onClick={() => setPick(null)}><RotateCcw /> Cambiar</Button>
          </div>
          <div className="space-y-3">
            {lines.map((l, i) => (
              <div key={i} className={l.who === "you" ? "flex flex-col items-end" : "flex"}>
                <div className={`max-w-[85%] rounded-2xl px-4 py-3 animate-rise ${l.who === "you" ? "bg-primary text-primary-foreground" : "glass"}`}>
                  <p className="text-xs opacity-70">{l.who === "you" ? "Tú" : "Contraparte (Myko)"}</p>
                  <p className="leading-relaxed">{l.text}</p>
                </div>
                {l.feedback && (
                  <div className="mt-2 max-w-[85%] rounded-xl border border-amber/40 px-4 py-2 text-sm animate-rise">
                    <span className="font-medium text-amber">Feedback de Myko · {l.score}/100 </span>
                    <span className="text-muted-foreground">{l.feedback}</span>
                  </div>
                )}
              </div>
            ))}
            {m.isPending && <p className="text-sm text-muted-foreground">Myko está en personaje…</p>}
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>
          {done ? (
            <div className="rounded-2xl glass p-5 text-center"><p className="font-display text-2xl">Escena completada · {avg}/100</p><Button className="mt-3" onClick={() => start(pick)}>Repetir escenario</Button></div>
          ) : (
            <form className="flex gap-2 rounded-2xl glass p-2" onSubmit={(e) => { e.preventDefault(); reply(); }}>
              <Textarea value={input} onChange={(e) => setInput(e.target.value)} rows={2} placeholder="Tu respuesta…" aria-label="Tu respuesta" className="border-0 bg-transparent focus-visible:ring-0" />
              <Button type="submit" size="icon" disabled={!input.trim() || m.isPending} aria-label="Responder"><Send /></Button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
