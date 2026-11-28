import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Check } from "lucide-react";
import { brainQuery, type Brain } from "@/lib/brain-query";
import { toggleTask } from "@/lib/brain.functions";
import { seo } from "@/lib/seo";
import { PageHeader } from "@/components/brain/AppSidebar";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/ruta")({
  head: () => seo("Hoja de Ruta y Onboarding", "Hitos estratégicos de Mycelium y tu checklist de Día 1, Semana 1 y Mes 1."),
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Ruta,
});

const STATUS: Record<string, string> = { done: "Lanzado", in_progress: "En curso", planned: "Próximo" };

function Ruta() {
  const { data } = useSuspenseQuery(brainQuery);
  const qc = useQueryClient();
  const toggle = useServerFn(toggleTask);
  const m = useMutation({
    mutationFn: (v: { id: string; done: boolean }) => toggle({ data: v }),
    onMutate: async (v) => {
      qc.setQueryData<Brain>(["brain"], (b) => b && { ...b, tasks: b.tasks.map((t) => (t.id === v.id ? { ...t, done: v.done } : t)) });
    },
    onSettled: () => qc.invalidateQueries({ queryKey: ["brain"] }),
  });
  const done = data.tasks.filter((t) => t.done).length;
  const pct = data.tasks.length ? Math.round((done / data.tasks.length) * 100) : 0;
  const phases = ["Día 1", "Semana 1", "Mes 1"];

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader kicker="Crecer en la red" title="Hoja de Ruta y Onboarding" />
      <div className="rounded-2xl glass p-6">
        <div className="flex items-end justify-between"><p className="font-display text-2xl">Tu progreso</p><p className="font-display text-4xl text-spore">{pct}%</p></div>
        <Progress value={pct} className="mt-4" />
      </div>

      <div className="mt-6 grid gap-5 md:grid-cols-3">
        {phases.map((p) => (
          <div key={p} className="rounded-2xl glass p-5">
            <p className="font-display text-xl">{p}</p>
            <ul className="mt-4 space-y-3">
              {data.tasks.filter((t) => t.phase === p).map((t) => (
                <li key={t.id}>
                  <button type="button" onClick={() => m.mutate({ id: t.id, done: !t.done })} className="flex w-full gap-3 text-left" aria-pressed={t.done}>
                    <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors ${t.done ? "border-spore bg-spore text-primary-foreground" : "border-muted-foreground"}`}>{t.done && <Check className="size-3" />}</span>
                    <span className="min-w-0"><span className={t.done ? "text-muted-foreground line-through" : ""}>{t.title}</span><span className="block text-xs text-muted-foreground">{t.description}</span></span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <h2 className="mt-12 font-display text-3xl">Hitos estratégicos</h2>
      <ol className="relative mt-6 space-y-6 border-l border-moss/50 pl-8">
        {data.milestones.map((ms) => (
          <li key={ms.id} className="relative">
            <span className={`absolute -left-[38px] top-1.5 size-3 rounded-full ${ms.status === "done" ? "bg-spore" : ms.status === "in_progress" ? "bg-amber shadow-[var(--glow-amber)]" : "bg-muted-foreground"}`} />
            <p className="text-xs uppercase tracking-wider text-muted-foreground">{ms.period} · {STATUS[ms.status] ?? ms.status}</p>
            <p className="font-display text-xl">{ms.title}</p>
            <p className="text-sm text-muted-foreground">{ms.description}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}
