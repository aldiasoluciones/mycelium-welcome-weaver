import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useMemo, useRef, useState } from "react";
import { ArrowRight, NotebookPen, Plus, Search, CalendarDays } from "lucide-react";
import { brainQuery } from "@/lib/brain-query";
import { seo } from "@/lib/seo";
import { PageHeader } from "@/components/brain/AppSidebar";
import { VaultNavigation } from "@/components/brain/VaultNavigation";
import { JournalForm } from "@/components/brain/JournalForm";
import { EasyReading } from "@/components/brain/EasyReading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAnnouncements } from "@/hooks/use-announcements";

export const Route = createFileRoute("/diario")({
  head: () => seo("Diario de operaciones y relevo · Al Día", "Registra la jornada de mantenimiento por voz o texto, conserva novedades y pendientes para el relevo y consulta fuentes atribuidas en Mycelium."),
  validateSearch: (search: Record<string, unknown>): { nuevo?: boolean } => search["nuevo"] === true || search["nuevo"] === "true" ? { nuevo: true } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Journal,
});

function Journal() {
  const { nuevo } = Route.useSearch();
  const { data } = useSuspenseQuery(brainQuery);
  const { announce } = useAnnouncements();
  const [creating, setCreating] = useState(nuevo === true || data.journals.length === 0);
  const [selectedId, setSelectedId] = useState<string | null>(data.journals[0]?.id ?? null);
  const [query, setQuery] = useState("");
  const [date, setDate] = useState("");
  const heading = useRef<HTMLHeadingElement | null>(null);
  const entries = useMemo(() => data.journals.filter((entry) => {
    const recorded = new Date(entry.occurred_at);
    const localDay = `${recorded.getFullYear()}-${String(recorded.getMonth() + 1).padStart(2, "0")}-${String(recorded.getDate()).padStart(2, "0")}`;
    return (!date || date === localDay) && `${entry.asset} ${entry.author} ${entry.shift} ${entry.activities} ${entry.news} ${entry.handover} ${entry.lesson}`.toLowerCase().includes(query.toLowerCase());
  }), [data.journals, query, date]);
  const selected = data.journals.find((entry) => entry.id === selectedId);
  const doc = data.docs.find((item) => item.id === selected?.doc_id);
  const blocks = selected ? [
    { label: "Actividad registrada", text: selected.activities },
    { label: "Novedades y anomalías", text: selected.news },
    { label: "Pendientes para el relevo", text: selected.handover },
    { label: "Lección del día", text: selected.lesson },
  ] : [];

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader kicker="Al Día / Daily Journal" title="Diario de turnos" />
      <VaultNavigation active="journal" openGaps={data.gaps.filter((gap) => gap.status === "open").length} />
      <div className="mb-7 flex flex-wrap items-center justify-between gap-4 border-b pb-5"><p className="max-w-xl text-sm text-amber">Demo compartida · Observaciones declaradas, no verificadas por planta. No autoriza intervención ni arranque.</p><Button onClick={() => { setCreating(true); announce("Nueva entrada de diario."); }} disabled={creating}><Plus />Nueva jornada</Button></div>
      <div className="grid min-w-0 gap-8 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="min-w-0 space-y-4" aria-label="Entradas del Diario">
          <div className="relative"><Search className="absolute top-3 left-3 size-4 text-muted-foreground" /><Input aria-label="Buscar en el Diario" placeholder="Activo, responsable, novedad…" value={query} onChange={(event) => setQuery(event.target.value)} className="pl-9" /></div>
          <div><Label htmlFor="journal-filter-date">Fecha del turno</Label><Input id="journal-filter-date" type="date" value={date} onChange={(event) => setDate(event.target.value)} className="mt-2 min-w-0" /></div>
          {(query || date) && <Button variant="ghost" size="sm" onClick={() => { setQuery(""); setDate(""); }}>Limpiar filtros</Button>}
          <p className="text-xs text-muted-foreground">{entries.length} entradas visibles · Hasta 200 recientes</p>
          <ul className="max-h-64 space-y-1 overflow-y-auto lg:max-h-[640px]">{entries.map((entry) => <li key={entry.id}><Button variant="ghost" className={`h-auto w-full flex-col items-start gap-1 whitespace-normal px-3 py-3 text-left ${selectedId === entry.id && !creating ? "bg-secondary" : ""}`} onClick={() => { setSelectedId(entry.id); setCreating(false); announce(`Entrada de ${entry.author}, ${entry.asset}, turno ${entry.shift}.`); }}><span className="flex w-full items-center gap-2 text-xs text-muted-foreground"><CalendarDays className="size-3 shrink-0" />{new Date(entry.occurred_at).toLocaleDateString("es")} · {entry.shift}</span><span className="break-words text-sm">{entry.asset}</span><span className="text-xs text-muted-foreground">{entry.author} · {entry.observation}</span></Button></li>)}</ul>
          {!entries.length && <p className="py-4 text-sm text-muted-foreground">{data.journals.length ? "No hay entradas con estos filtros." : "La memoria del turno empieza con tu primera entrada."}</p>}
          <Button asChild variant="outline" className="w-full"><Link to="/pulsos"><NotebookPen />Revisar pulsos <ArrowRight /></Link></Button>
        </aside>
        <section className="min-w-0 border-t pt-6 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0" aria-label="Jornada y relevo">
          {creating ? <JournalForm profiles={data.profiles} onSaved={(id) => { setSelectedId(id); setCreating(false); setQuery(""); setDate(""); window.setTimeout(() => heading.current?.focus(), 0); }} onCancel={() => { setCreating(false); }} /> : selected && doc ? <>
            <div className="mb-6 border-b pb-5"><p className="flex items-center gap-2 text-xs text-spore"><NotebookPen className="size-4" />{selected.shift} · {new Date(selected.occurred_at).toLocaleString("es")}</p><h2 ref={heading} tabIndex={-1} className="mt-3 break-words font-display text-3xl">{selected.asset}</h2><p className="mt-2 text-sm text-muted-foreground">{selected.author} · {selected.observation}</p><p className="mt-3 text-xs text-amber">Declarado · Pendiente de validación</p></div>
            <EasyReading key={`${doc.id}:${doc.version}`} input={{ kind: "doc", id: doc.id, version: doc.version }} original={<div className="space-y-7">{blocks.map((block) => <section key={block.label}><h3 className="font-display text-xl">{block.label}</h3><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">{block.text || "Sin información registrada."}</p></section>)}</div>} />
            <footer className="mt-8 border-t pt-4 text-xs text-muted-foreground"><p className="break-words">Fuente: {doc.title} · v{doc.version} · {doc.author}</p><p className="mt-2">Guardado: {new Date(selected.created_at).toLocaleString("es")}</p><div className="mt-4 flex flex-wrap gap-2"><Button asChild variant="outline" size="sm"><Link to="/asistente" search={{ agente: "bolete" }}>Consultar a Bolete <ArrowRight /></Link></Button><Button asChild variant="ghost" size="sm"><Link to="/bitacora">Ver Bitácora</Link></Button></div></footer>
          </> : <div className="py-12"><NotebookPen className="mb-4 size-8 text-spore" /><h2 className="font-display text-2xl">Cada turno deja memoria</h2><Button className="mt-5" onClick={() => setCreating(true)}><Plus />Registrar jornada</Button></div>}
        </section>
      </div>
    </div>
  );
}