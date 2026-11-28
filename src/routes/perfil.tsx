import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, Send, Sparkles, Briefcase, Wrench, Mail, Sprout } from "lucide-react";
import { brainQuery } from "@/lib/brain-query";
import { saveProfile } from "@/lib/brain.functions";
import { seo } from "@/lib/seo";
import { useVoice } from "@/hooks/use-voice";
import { Orb, type OrbState } from "@/components/brain/Orb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const Route = createFileRoute("/perfil")({
  head: () => seo("Mi Perfil de Colaborador", "Activa tu perfil en Mycelium con una entrevista viva junto a Myko."),
  validateSearch: (search: Record<string, unknown>): { nuevo?: boolean } =>
    search["nuevo"] === true || search["nuevo"] === "true" ? { nuevo: true } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Perfil,
});

type P = { name: string; title: string; area: string; avatar: string; vibe: string; superpowers: string[]; ritual: string; collaborate: string; tools: string[]; contact: string };
type Key = keyof P;
const EMPTY: P = { name: "", title: "", area: "", avatar: "🍄", vibe: "", superpowers: [], ritual: "", collaborate: "", tools: [], contact: "" };
const TUTOR: Record<string, string> = { "Ingeniería": "Maitake", "Producto": "Celia", "Ventas": "Truffle", "Marketing": "Spore", "Operaciones y Soporte": "Myko" };
const AVATARS = ["🍄", "🌱", "🌿", "🌲", "🦔", "🐌", "🦋", "🌙"];

const STEPS: { key: Key; ask: (p: P) => string; chips?: string[]; list?: boolean }[] = [
  { key: "name", ask: () => "¡Hola! Soy Myko. Activemos tu perfil en un minuto, rapidito: ¿cómo te llamas?" },
  { key: "title", ask: (p) => `¡Encantado, ${p.name}! ¿Cuál es tu puesto en Mycelium?` },
  { key: "area", ask: () => "¿En qué área vas a echar raíces?", chips: Object.keys(TUTOR) },
  { key: "superpowers", ask: () => "Hora del lado LinkedIn: dime tus superpoderes profesionales, separados por comas.", list: true },
  { key: "tools", ask: () => "¿Con qué herramientas trabajas mejor? Sepáralas con comas.", list: true },
  { key: "vibe", ask: () => "Ahora el lado Instagram: ¿qué te apasiona fuera del trabajo? Una frase que te describa.", chips: ["Café de especialidad y montaña", "Música, libros y gatos", "Cocinar para amigos", "Correr al amanecer"] },
  { key: "ritual", ask: () => "¿Cuál es tu ritual de trabajo? Por ejemplo, tu hora más productiva o cómo arrancas el día.", chips: ["Foco profundo por la mañana", "Arranco con música y lista de tareas", "Noctámbulo creativo"] },
  { key: "collaborate", ask: () => "¿Cómo te gusta colaborar? ¿Mensajes asíncronos, llamadas rápidas, pizarras…?", chips: ["Asíncrono por Slack", "Llamadas cortas de 15 min", "Sesiones de pizarra en vivo"] },
  { key: "contact", ask: () => "Por último, ¿por dónde te contacta la red? Tu correo o tu usuario de Slack.", },
  { key: "avatar", ask: () => "¡Listo! Elige tu avatar del bosque y activo tu perfil.", chips: AVATARS },
];

type Msg = { who: "myko" | "you"; text: string };

function Perfil() {
  const { nuevo } = Route.useSearch();
  const { data } = useSuspenseQuery(brainQuery);
  const existing = data.profiles[0];
  const [p, setP] = useState<P>(EMPTY);
  const [step, setStep] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>([{ who: "myko", text: STEPS[0]?.ask(EMPTY) ?? "¿Cómo te llamas?" }]);
  const [input, setInput] = useState("");
  const [redo, setRedo] = useState(nuevo === true);
  const qc = useQueryClient();
  const save = useServerFn(saveProfile);
  const endRef = useRef<HTMLDivElement>(null);

  const tutor = TUTOR[p.area] ?? "Myko";
  const bio = p.name ? `${p.title || "Nuevo nodo"} en ${p.area || "Mycelium"}. ${p.vibe}`.trim() : "";

  const m = useMutation({
    mutationFn: (v: P) => save({ data: { ...v, tutor, bio } }),
    onSuccess: async () => {
      const t = `¡Perfil activado, ${p.name}! Ya eres parte del micelio. Tu tutor será ${tutor}. Ahora sí, pregúntame lo que quieras.`;
      setMsgs((x) => [...x, { who: "myko", text: t }]);
      voice.speak(t);
      await qc.invalidateQueries({ queryKey: ["brain"] });
      setRedo(false);
    },
    onError: () => setMsgs((x) => [...x, { who: "myko", text: "Se me enredaron las hifas al guardar. Intenta de nuevo." }]),
  });

  const answer = (raw: string) => {
    const text = raw.trim();
    const s = STEPS[step];
    if (!text || !s || m.isPending) return;
    const value = s.list ? text.split(/,| y /).map((t) => t.trim()).filter(Boolean).slice(0, 10) : text;
    const next = { ...p, [s.key]: value } as P;
    setP(next);
    setInput("");
    const out: Msg[] = [{ who: "you", text }];
    const n = step + 1;
    setStep(n);
    if (n < STEPS.length) {
      const q = STEPS[n]?.ask(next) ?? "";
      out.push({ who: "myko", text: q });
      voice.speak(q);
    } else m.mutate(next);
    setMsgs((x) => [...x, ...out]);
  };

  const voice = useVoice(answer);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [msgs]);

  if (existing && !redo && step === 0) {
    return (
      <div className="mx-auto max-w-4xl">
        <Header />
        <ProfileCard p={{ ...existing }} tutor={existing.tutor} bio={existing.bio} live={false} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild><Link to="/asistente">Hablar con Myko</Link></Button>
          <Button variant="outline" onClick={() => setRedo(true)}>Crear otro perfil</Button>
        </div>
      </div>
    );
  }

  const cur = STEPS[step];
  const state: OrbState = voice.listening ? "listening" : m.isPending ? "thinking" : voice.speaking ? "speaking" : "idle";

  return (
    <div className="mx-auto max-w-6xl">
      <Header />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="min-w-0">
          <div className="flex flex-col items-center pb-4">
            <Orb state={state} size={140} onClick={() => voice.supported.listen && (voice.listening ? voice.stopListening() : voice.listen())} />
            <p className="mt-3 text-sm text-muted-foreground" aria-live="polite">{voice.interim || `Pregunta ${Math.min(step + 1, STEPS.length)} de ${STEPS.length}`}</p>
          </div>
          <div className="space-y-3">
            {msgs.map((x, i) => (
              <div key={i} className={x.who === "you" ? "flex justify-end" : "flex"}>
                <p className={`max-w-[85%] animate-rise rounded-2xl px-4 py-3 ${x.who === "you" ? "bg-primary text-primary-foreground" : "glass"}`}>{x.text}</p>
              </div>
            ))}
            {m.isPending && <p className="glass inline-block rounded-2xl px-4 py-3 text-muted-foreground">Conectando tu nodo a la red…</p>}
            <div ref={endRef} />
          </div>
          {cur && (
            <>
              {cur.chips && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {cur.chips.map((c) => (
                    <button key={c} type="button" onClick={() => answer(c)} className={`rounded-full border px-3 py-1.5 text-muted-foreground transition-colors hover:border-spore hover:text-foreground ${cur.key === "avatar" ? "text-2xl" : "text-xs"}`}>{c}</button>
                  ))}
                </div>
              )}
              {cur.key !== "avatar" && (
                <form className="mt-4 flex gap-2 rounded-2xl glass p-2" onSubmit={(e) => { e.preventDefault(); answer(input); }}>
                  <Button type="button" variant="ghost" size="icon" disabled={!voice.supported.listen} onClick={() => (voice.listening ? voice.stopListening() : voice.listen())} aria-label={voice.listening ? "Detener micrófono" : "Activar micrófono"}>
                    {voice.listening ? <MicOff /> : <Mic />}
                  </Button>
                  <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tu respuesta…" className="border-0 bg-transparent focus-visible:ring-0" aria-label="Respuesta para Myko" />
                  <Button type="submit" size="icon" disabled={!input.trim()} aria-label="Enviar respuesta"><Send /></Button>
                </form>
              )}
            </>
          )}
          {!cur && !m.isPending && m.isSuccess && <Button asChild className="mt-4"><Link to="/asistente">Ir con Myko</Link></Button>}
        </section>
        <aside className="lg:sticky lg:top-12 lg:self-start">
          <ProfileCard p={p} tutor={tutor} bio={bio} live />
        </aside>
      </div>
    </div>
  );
}

function Header() {
  return (
    <header className="mb-8 animate-rise">
      <p className="text-xs uppercase tracking-[0.2em] text-spore">Tu nodo en la red</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">Perfil de Colaborador</h1>
      <p className="mt-3 max-w-2xl text-muted-foreground">Mitad carta profesional, mitad diario visual. Myko lo arma contigo en una entrevista viva.</p>
    </header>
  );
}

function ProfileCard({ p, tutor, bio, live }: { p: Omit<P, "avatar"> & { avatar: string }; tutor: string; bio: string; live: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl glass">
      <div className="relative h-24 bg-linear-to-br from-moss/60 via-spore/30 to-amber/30">
        {live && <span className="absolute right-3 top-3 rounded-full bg-background/60 px-2 py-0.5 text-[10px] uppercase tracking-wider text-spore">En vivo</span>}
      </div>
      <div className="px-5 pb-5">
        <div className="-mt-10 grid size-20 place-items-center rounded-full border-4 border-background bg-card text-4xl shadow-[var(--glow-spore)]">{p.avatar}</div>
        <p className="mt-3 truncate font-display text-2xl">{p.name || "Tu nombre"}</p>
        <p className="text-sm text-muted-foreground">{p.title || "Tu puesto"}{p.area ? ` · ${p.area}` : ""}</p>
        {bio && <p className="mt-3 text-sm">{bio}</p>}

        <div className="mt-4 grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-xl border border-spore/30 p-3"><p className="flex items-center gap-1 text-spore"><Sparkles className="size-3" /> Ritual</p><p className="mt-1 text-muted-foreground">{p.ritual || "—"}</p></div>
          <div className="rounded-xl border border-amber/30 p-3"><p className="flex items-center gap-1 text-amber"><Sprout className="size-3" /> Tutor</p><p className="mt-1 text-muted-foreground">{tutor}</p></div>
        </div>

        <div className="mt-4 space-y-3 border-t border-border pt-4 text-sm">
          <Row icon={<Briefcase className="size-4" />} label="Superpoderes" items={p.superpowers} />
          <Row icon={<Wrench className="size-4" />} label="Herramientas" items={p.tools} />
          <p className="flex items-start gap-2 text-muted-foreground"><Mail className="mt-0.5 size-4 shrink-0" /><span className="min-w-0"><span className="block text-xs">Colabora: {p.collaborate || "—"}</span><span className="block truncate text-foreground">{p.contact || "—"}</span></span></p>
        </div>
      </div>
    </div>
  );
}

function Row({ icon, label, items }: { icon: React.ReactNode; label: string; items: string[] }) {
  return (
    <div className="flex items-start gap-2 text-muted-foreground">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0"><p className="text-xs">{label}</p>
        <div className="mt-1 flex flex-wrap gap-1">{items.length ? items.map((s) => <span key={s} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-foreground">{s}</span>) : "—"}</div>
      </div>
    </div>
  );
}
