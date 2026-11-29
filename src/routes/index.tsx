import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, CheckCircle2, GitBranch, Radio, Heart, Cable, NotebookPen } from "lucide-react";
import { brainQuery } from "@/lib/brain-query";
import { seo } from "@/lib/seo";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { PulseNetwork } from "@/components/brain/PulseNetwork";
import { priorityPulses } from "@/lib/pulses";
import { JOURNAL_CATEGORY } from "@/lib/journal";

export const Route = createFileRoute("/")({
  head: () => seo("Inicio · Al Día", "Tu inicio en Mycelium para Al Día: novedades de mantenimiento, cuidado personal, fuentes de la red y onboarding."),
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useSuspenseQuery(brainQuery);
  const done = data.tasks.filter((t) => t.done).length;
  const pct = data.tasks.length ? Math.round((done / data.tasks.length) * 100) : 0;
  const active = priorityPulses(data.pulses);
  const stats = [
    { label: "Onboarding completado", value: `${pct}%`, icon: CheckCircle2 },
    { label: "Manuales en el Vault", value: data.docs.filter((doc) => doc.category !== JOURNAL_CATEGORY).length, icon: BookOpen },
    { label: "Señales por revisar", value: data.pulseStats.pending, icon: Radio },
  ];
  return (
    <div className="mx-auto max-w-6xl">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b pb-6">
        <div><p className="flex items-center gap-2 text-xs text-spore"><GitBranch className="size-4" />AL DÍA · POWERED BY ALJ</p><h1 className="mt-3 font-display text-4xl sm:text-5xl">Mycelium</h1><p className="mt-2 text-sm text-muted-foreground">El turno empieza con las personas.</p></div>
        <Button variant="outline" asChild><Link to="/perfil" search={{ nuevo: true }}>Activar mi perfil <ArrowRight /></Link></Button>
      </header>
      <section className="grid gap-4 border-b py-5 sm:grid-cols-2" aria-label="Cuidado y fuentes">
        <Link to="/cuidado" className="flex min-w-0 items-center gap-4 py-3 transition-colors hover:text-spore"><Heart className="size-7 shrink-0 text-amber" /><span className="min-w-0 flex-1"><span className="block font-display text-xl">Tu cuidado personal</span><span className="mt-1 block text-xs text-muted-foreground">¿Cómo llegas hoy? · Espacio privado</span></span><ArrowRight className="size-4 shrink-0" /></Link>
        <Link to="/conectores" className="flex min-w-0 items-center gap-4 py-3 transition-colors hover:text-spore"><Cable className="size-7 shrink-0 text-spore" /><span className="min-w-0 flex-1"><span className="block font-display text-xl">Fuentes de la red</span><span className="mt-1 block text-xs text-muted-foreground">Documentos, comunicación, activos y sensores</span></span><ArrowRight className="size-4 shrink-0" /></Link>
      </section>
      <section className="flex flex-wrap items-center justify-between gap-4 border-b py-5" aria-label="Diario de operaciones">
        <div className="flex min-w-0 items-center gap-4"><NotebookPen className="size-7 shrink-0 text-spore" /><div className="min-w-0"><h2 className="font-display text-xl">Diario de turnos</h2><p className="mt-1 text-xs text-muted-foreground">{data.journals.length ? `Último registro: ${data.journals[0]?.asset} · ${data.journals[0]?.shift}` : "Tu jornada y lo que queda para el relevo"}</p></div></div>
        <Button asChild variant="outline"><Link to="/diario">Registrar mi jornada <ArrowRight /></Link></Button>
      </section>
      <section className="border-b py-6 sm:py-8">
        <p className="text-xs text-amber">PULSOS DEL BOSQUE</p>
        <div className="mt-4 grid items-center gap-3 sm:grid-cols-[0.9fr_1.1fr]">
          <div><div className="flex items-center gap-5 sm:block"><p className="font-display text-6xl sm:text-8xl">{data.pulseStats.resolved.toString().padStart(2, "0")}</p><h2 className="max-w-sm font-display text-xl sm:mt-3 sm:text-2xl">Respuestas resueltas.<br />El foco empieza aquí.</h2></div><p className="mt-3 text-xs text-muted-foreground">Revisadas desde el Vault · {data.pulseStats.demoResolved} de demostración</p></div>
          <PulseNetwork pulses={active} resolved={data.pulseStats.resolved} />
        </div>
        <div className="mt-5 flex flex-wrap gap-3"><Button asChild><Link to="/pulsos"><Radio />Revisar pulsos <ArrowRight /></Link></Button><Button variant="ghost" asChild><Link to="/asistente">Hablar con Myko <ArrowRight /></Link></Button></div>
      </section>
      <section className="mt-7">
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-2xl">Lo que pide tu atención</h2><span className="text-xs text-muted-foreground">{active.length} señales</span></div>
        <div className="divide-y border-y">{active.length ? active.map((p, i) => <Link key={p.id} to="/pulsos" className="flex items-center gap-4 py-4 transition-colors hover:text-spore"><span className="font-mono text-xs text-amber">0{i + 1}</span><span className="min-w-0 flex-1"><span className="block text-sm">{p.title}</span><span className="mt-1 block text-xs text-muted-foreground">{p.area} · {p.origin === "demo" ? "Caso de demo" : p.origin === "radar" ? "Duda recurrente" : "Situación ingresada"}</span></span><ArrowRight className="size-4 shrink-0" /></Link>) : <p className="py-5 text-sm text-muted-foreground">No hay señales pendientes.</p>}</div>
      </section>
      <section className="mt-8 grid gap-6 border-b pb-6 sm:grid-cols-3">
        {stats.map((s) => <div key={s.label} className="flex items-center gap-4"><s.icon className="size-5 shrink-0 text-spore" /><div><p className="font-display text-3xl">{s.value}</p><p className="text-xs text-muted-foreground">{s.label}</p></div></div>)}
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="py-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl">Tu onboarding</h3>
            <Link to="/ruta" className="text-sm text-spore hover:underline">Ver ruta</Link>
          </div>
          <Progress value={pct} className="mt-4" />
          <p className="mt-2 text-sm text-muted-foreground">{done} de {data.tasks.length} pasos completados</p>
          <ul className="mt-4 space-y-2">
            {data.tasks.filter((t) => !t.done).slice(0, 4).map((t) => (
              <li key={t.id} className="flex gap-3 text-sm"><span className="mt-1.5 size-2 shrink-0 rounded-full bg-amber" /><span><span className="text-muted-foreground">{t.phase} · </span>{t.title}</span></li>
            ))}
          </ul>
        </div>
        <div className="py-2">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-2xl">Memoria viva</h3>
            <Link to="/bitacora" className="text-sm text-spore hover:underline">Bitácora</Link>
          </div>
          <ul className="mt-4 space-y-3">
            {data.changelog.slice(0, 5).map((c) => (
              <li key={c.id} className="text-sm">
                <p>{c.entity_title}{c.version ? <span className="text-muted-foreground"> · v{c.version}</span> : null}</p>
                <p className="text-muted-foreground">{c.author} — {c.reason}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
