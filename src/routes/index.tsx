import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowRight, BookOpen, Radar, Users, CheckCircle2 } from "lucide-react";
import { brainQuery } from "@/lib/brain-query";
import { seo } from "@/lib/seo";
import { PageHeader } from "@/components/brain/AppSidebar";
import { Orb } from "@/components/brain/Orb";
import { Progress } from "@/components/ui/progress";

export const Route = createFileRoute("/")({
  head: () => seo("Dashboard", "Tu progreso de onboarding en Mycelium y lo último del Vault."),
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Dashboard,
});

function Dashboard() {
  const { data } = useSuspenseQuery(brainQuery);
  const done = data.tasks.filter((t) => t.done).length;
  const pct = data.tasks.length ? Math.round((done / data.tasks.length) * 100) : 0;
  const openGaps = data.gaps.filter((g) => g.status === "open");
  const stats = [
    { label: "Onboarding completado", value: `${pct}%`, icon: CheckCircle2 },
    { label: "Manuales en el Vault", value: data.docs.length, icon: BookOpen },
    { label: "Roles en la red", value: data.roles.length, icon: Users },
    { label: "Vacíos detectados", value: openGaps.length, icon: Radar },
  ];
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader kicker="Bienvenida a la red" title="This is what Tuesday feels like">
        Myko es tu segundo cerebro: pregúntale lo que sea sobre Mycelium y te responde citando el Vault.
      </PageHeader>

      <section className="grid items-center gap-8 rounded-3xl glass p-8 md:grid-cols-[auto_1fr]">
        <Orb state="idle" size={180} />
        <div className="min-w-0">
          <h2 className="font-display text-3xl">Hola, soy Myko 🍄</h2>
          <p className="mt-2 text-muted-foreground">Vivo bajo tierra conectando a todo el equipo. Háblame por voz o escríbeme; si algo no está documentado te digo a quién preguntar.</p>
          <Link to="/asistente" className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground shadow-[var(--glow-spore)] transition-transform hover:scale-[1.03]">
            Hablar con Myko <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s, i) => (
          <div key={s.label} className="rounded-2xl glass p-5 animate-rise" style={{ animationDelay: `${i * 60}ms` }}>
            <s.icon className="size-5 text-spore" />
            <p className="mt-4 font-display text-4xl">{s.value}</p>
            <p className="text-sm text-muted-foreground">{s.label}</p>
          </div>
        ))}
      </section>

      <section className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl glass p-6">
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
        <div className="rounded-2xl glass p-6">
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
