import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Radar, BookOpen, Users, Check } from "lucide-react";
import { brainQuery } from "@/lib/brain-query";
import { resolveGap } from "@/lib/brain.functions";
import { seo } from "@/lib/seo";
import { PageHeader } from "@/components/brain/AppSidebar";
import { VaultNavigation } from "@/components/brain/VaultNavigation";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/bitacora")({
  head: () => seo("Bitácora de Memoria", "Historial de cambios del Vault y radar de vacíos de información."),
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Bitacora,
});

function Bitacora() {
  const { data } = useSuspenseQuery(brainQuery);
  const qc = useQueryClient();
  const resolve = useServerFn(resolveGap);
  const m = useMutation({ mutationFn: resolve, onSuccess: () => qc.invalidateQueries({ queryKey: ["brain"] }) });
  const open = data.gaps.filter((g) => g.status === "open");
  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div>
        <PageHeader kicker="Linaje bi-temporal" title="Bitácora de Memoria">Nada se borra: cada cambio guarda autor, fecha y motivo.</PageHeader>
        <VaultNavigation active="memory" openGaps={open.length} />
        <ol className="relative space-y-5 border-l border-moss/50 pl-8">
          {data.changelog.map((c) => (
            <li key={c.id} className="relative animate-rise">
              <span className="absolute -left-[41px] top-0.5 grid size-5 place-items-center rounded-full bg-secondary text-spore">{c.entity_type === "doc" ? <BookOpen className="size-3" /> : <Users className="size-3" />}</span>
              <p className="text-xs text-muted-foreground">{new Date(c.created_at).toLocaleString("es")} · {c.author}</p>
              <p className="font-medium">{c.entity_title}{c.version ? <span className="text-spore"> · v{c.version}</span> : null}</p>
              <p className="text-sm text-muted-foreground">{c.reason}</p>
            </li>
          ))}
        </ol>
      </div>
      <aside className="space-y-4 lg:pt-28">
        <div className="rounded-2xl border border-amber/40 p-5">
          <p className="flex items-center gap-2 font-display text-xl text-amber"><Radar className="size-5" /> Radar de vacíos</p>
          <p className="mt-1 text-xs text-muted-foreground">Preguntas que Myko no encontró en el Vault.</p>
          {open.length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Sin vacíos abiertos. El bosque está bien conectado.</p> : (
            <ul className="mt-4 space-y-4">
              {open.map((g) => (
                <li key={g.id} className="text-sm">
                  <p>“{g.question}” <span className="text-amber">×{g.count}</span></p>
                  {g.suggested_contact && <p className="text-xs text-muted-foreground">Referente: {g.suggested_contact}</p>}
                  <div className="mt-2 flex gap-2">
                    <Link to="/vault" className="text-xs text-spore underline">Crear nota</Link>
                    <Button size="sm" variant="ghost" className="h-6 px-2 text-xs" onClick={() => m.mutate({ data: { id: g.id } })}><Check className="size-3" /> Resuelto</Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
