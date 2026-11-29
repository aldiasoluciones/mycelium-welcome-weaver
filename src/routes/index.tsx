import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Sparkles, Radar, UserRound } from "lucide-react";
import { brainQuery } from "@/lib/brain-query";
import { seo } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { PulseNetwork } from "@/components/brain/PulseNetwork";
import { priorityPulses } from "@/lib/pulses";

export const Route = createFileRoute("/")({
  head: () => seo("Mycelium · Memoria viva de Al Día", "Myko, Radar y Vault: conversación con fuentes, novedades entre turnos y memoria técnica trazable para Al Día."),
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useSuspenseQuery(brainQuery);
  const active = priorityPulses(data.pulses);
  return (
    <div className="mx-auto max-w-5xl">
      <header className="border-b pb-8">
        <p className="font-mono text-xs text-spore">AL DÍA · POWERED BY ALJ</p>
        <h1 className="mt-4 font-display text-5xl sm:text-6xl">Mycelium</h1>
        <p className="mt-4 max-w-xl text-lg text-muted-foreground">Lo que aprende un turno, acompaña al siguiente.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild><Link to="/asistente"><Sparkles />Hablar con Myko<ArrowRight /></Link></Button>
          <Button variant="ghost" asChild><Link to="/perfil" search={{ nuevo: true }}><UserRound />Activar mi perfil</Link></Button>
        </div>
      </header>

      <section className="grid items-center gap-6 border-b py-7 sm:grid-cols-2" aria-labelledby="radar-title">
        <div className="min-w-0">
          <p className="font-mono text-xs text-amber">PULSOS DEL BOSQUE</p>
          <h2 id="radar-title" className="mt-3 font-display text-3xl">Lo que pide tu atención</h2>
          <div className="mt-4 divide-y divide-border">
            {active.length ? active.map((pulse, index) => (
              <Link key={pulse.id} to="/pulsos" className="flex min-h-12 items-center gap-3 py-3 text-sm hover:text-spore">
                <span className="shrink-0 font-mono text-xs text-amber">0{index + 1}</span>
                <span className="min-w-0 flex-1 break-words">{pulse.title}<span className="mt-1 block text-xs text-muted-foreground">{pulse.origin === "demo" ? "Caso de demostración" : pulse.origin === "radar" ? "Duda recurrente" : "Situación registrada"}</span></span>
                <ArrowRight className="size-4 shrink-0" />
              </Link>
            )) : <p className="py-4 text-sm text-muted-foreground">No hay señales pendientes.</p>}
          </div>
          <Button asChild variant="outline" className="mt-4"><Link to="/pulsos"><Radar />Abrir el Radar</Link></Button>
        </div>
        <PulseNetwork pulses={active} resolved={data.pulseStats.resolved} />
      </section>

      <section className="flex flex-wrap items-center justify-between gap-5 py-7" aria-labelledby="vault-title">
        <div className="min-w-0"><h2 id="vault-title" className="flex items-center gap-3 font-display text-2xl"><BookOpen className="size-5 shrink-0 text-spore" />El Vault</h2><p className="mt-2 text-sm text-muted-foreground">Manuales, relevos y lecciones. Con autor y versión.</p></div>
        <Button asChild variant="outline"><Link to="/vault">Consultar la memoria<ArrowRight /></Link></Button>
      </section>
      <p className="border-t pt-4 text-xs text-muted-foreground">Demo compartida · Sin monitoreo externo. Los ejemplos no autorizan intervenciones ni arranques.</p>
    </div>
  );
}
