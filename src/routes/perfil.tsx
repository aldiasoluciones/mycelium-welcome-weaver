import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight, Briefcase, Check, LoaderCircle, Mail, Mic, MicOff, Pause, Play, Plus, Send, Sparkles, Sprout, Wrench } from "lucide-react";
import { brainQuery } from "@/lib/brain-query";
import { saveProfile } from "@/lib/brain.functions";
import { seo } from "@/lib/seo";
import { useVoice } from "@/hooks/use-voice";
import { useSensory } from "@/hooks/use-sensory";
import { SensoryButton } from "@/components/brain/SensorySettings";
import { VoiceCaptions } from "@/components/brain/VoiceCaptions";
import { useAnnouncements } from "@/hooks/use-announcements";
import { useInteractionShortcuts } from "@/hooks/use-interaction-shortcuts";
import { agentForTutor } from "@/lib/agents";
import { Orb, type OrbState } from "@/components/brain/Orb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AREA_SUGGESTIONS,
  AVATARS,
  canContinueProfile,
  EMPTY_PROFILE,
  PROFILE_STEPS,
  TUTORS,
  toggleChoice,
  type ProfileDraft,
} from "@/lib/profile-flow";

export const Route = createFileRoute("/perfil")({
  head: () => seo("Mi Perfil de Colaborador", "Activa tu perfil en Mycelium con una entrevista viva junto a Myko."),
  validateSearch: (search: Record<string, unknown>): { nuevo?: boolean } =>
    search["nuevo"] === true || search["nuevo"] === "true" ? { nuevo: true } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Perfil,
});

type Msg = { who: "myko" | "you"; text: string };

const VIBES = ["Café de especialidad y montaña", "Música, libros y gatos", "Cocinar para amigos", "Correr al amanecer"];
const RITUALS = ["Foco profundo por la mañana", "Música y lista de tareas", "Noctámbulo creativo"];
const COLLABORATION = ["Mensajes asíncronos", "Llamadas cortas de 15 min", "Sesiones de pizarra en vivo"];

function promptFor(step: number, profile: ProfileDraft): string {
  if (step === 0) return "¡Hola! Soy Myko. En cuatro pasos activamos tu nodo. ¿Cómo te llamas y cuál es tu puesto?";
  if (step === 1) return `¡Gracias, ${profile.name}! Elige tu área y un avatar para encontrar tu lugar en la red.`;
  if (step === 2) return "Exploremos tu faceta profesional. Toca tus superpoderes y herramientas; puedes elegir varios.";
  return "Último paso: tu faceta humana. Elige lo que te represente y activa tu perfil. Todo esto es opcional.";
}

function splitList(text: string): string[] {
  return text.split(/,| y /).map((item) => item.trim()).filter(Boolean).slice(0, 10);
}

function identityFromSpeech(text: string, current: ProfileDraft): ProfileDraft {
  const clean = text.trim();
  const match = clean.match(/(?:me llamo|mi nombre es|soy)\s+(.+?)(?:,|\s+y\s+(?:soy|trabajo como)|\s+mi puesto es)\s+(.+)/i);
  if (!match) return { ...current, name: clean };
  return { ...current, name: match[1]?.trim() ?? clean, title: match[2]?.trim() ?? "" };
}

function Perfil() {
  const { announce } = useAnnouncements();
  const { reducedMotion } = useSensory();
  const { nuevo } = Route.useSearch();
  const { data } = useSuspenseQuery(brainQuery);
  const existing = data.profiles[0];
  const [p, setP] = useState<ProfileDraft>(EMPTY_PROFILE);
  const [step, setStep] = useState(0);
  const [msgs, setMsgs] = useState<Msg[]>([{ who: "myko", text: promptFor(0, EMPTY_PROFILE) }]);
  const [redo, setRedo] = useState(nuevo === true);
  const [customPower, setCustomPower] = useState("");
  const [customTool, setCustomTool] = useState("");
  const qc = useQueryClient();
  const save = useServerFn(saveProfile);
  const messagesRef = useRef<HTMLDivElement>(null);

  const tutor = TUTORS[p.area] ?? "Myko";
  const bio = p.name ? `${p.title || "Nuevo nodo"} en ${p.area || "Mycelium"}. ${p.vibe}`.trim() : "";
  const suggestions = AREA_SUGGESTIONS[p.area] ?? { superpowers: [], tools: [] };

  const m = useMutation({
    mutationFn: (value: ProfileDraft) => save({ data: { ...value, tutor: TUTORS[value.area] ?? "Myko", bio: `${value.title || "Nuevo nodo"} en ${value.area || "Mycelium"}. ${value.vibe}`.trim() } }),
    onSuccess: async (_result, saved) => {
      const assignedTutor = TUTORS[saved.area] ?? "Myko";
      const text = `¡Perfil activado, ${saved.name}! Ya eres parte del micelio. Tu tutor será ${assignedTutor}. Ahora sí, pregúntame lo que quieras.`;
      setStep(PROFILE_STEPS.length);
      setMsgs((items) => [...items, { who: "myko", text }]);
      announce(`Perfil de ${saved.name} guardado con éxito. Tu tutor es ${assignedTutor}.`);
      voice.speak(text);
      await qc.invalidateQueries({ queryKey: ["brain"] });
      setRedo(false);
    },
    onError: () => { setMsgs((items) => [...items, { who: "myko", text: "Se me enredaron las hifas al guardar. Intenta de nuevo." }]); announce("No se pudo guardar tu perfil. Tus respuestas siguen disponibles."); },
  });

  const advance = (summary: string) => {
    if (!canContinueProfile(step, p) || m.isPending) return;
    voice.stopListening();
    voice.stopSpeaking();
    if (step === PROFILE_STEPS.length - 1) {
      setMsgs((items) => [...items, { who: "you", text: summary }]);
      m.mutate(p);
      announce("Guardando tu perfil.");
      return;
    }
    const nextStep = step + 1;
    const nextPrompt = promptFor(nextStep, p);
    setStep(nextStep);
    announce(`Paso ${nextStep + 1} de cuatro. ${nextPrompt}`);
    setMsgs((items) => [...items, { who: "you", text: summary }, { who: "myko", text: nextPrompt }]);
    voice.speak(nextPrompt);
  };

  const back = () => {
    voice.stopListening();
    voice.stopSpeaking();
    const previous = Math.max(0, step - 1);
    setStep(previous);
    announce(`Paso ${previous + 1} de cuatro. ${promptFor(previous, p)}`);
  };

  const handleVoice = (text: string) => {
    if (step === 0) setP((current) => identityFromSpeech(text, current));
    if (step === 1) {
      const normalized = text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
      const area = Object.keys(TUTORS).find((item) => normalized.includes(item.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase()));
      if (area) setP((current) => ({ ...current, area }));
    }
    if (step === 2) setP((current) => ({ ...current, superpowers: [...new Set([...current.superpowers, ...splitList(text)])].slice(0, 10) }));
    if (step === 3) setP((current) => ({ ...current, vibe: text }));
  };

  const voice = useVoice(handleVoice, m.isPending);
  useInteractionShortcuts({
    onMicrophone: () => {
      if (!voice.supported.listen || (existing && !redo) || step >= PROFILE_STEPS.length) return;
      if (voice.listening) voice.stopListening();
      else voice.listen();
    },
    onSpeech: voice.togglePause,
    onCancel: voice.pauseConversation,
  });
  useEffect(() => {
    if (voice.listening) announce("Myko te está escuchando.");
    else if (voice.error) announce(voice.error);
  }, [voice.listening, voice.error, announce]);
  useEffect(() => {
    const pane = messagesRef.current;
    if (pane) pane.scrollTo({ top: pane.scrollHeight, behavior: reducedMotion ? "instant" : "smooth" });
  }, [msgs, reducedMotion]);

  if (existing && !redo && step === 0) {
    return (
      <div className="mx-auto max-w-4xl">
        <Header />
        <ProfileCard p={{ ...existing }} tutor={existing.tutor} bio={existing.bio} live={false} />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button asChild><Link to="/asistente" search={{ agente: agentForTutor(existing.tutor) }}>Hablar con {existing.tutor}</Link></Button>
          <Button variant="outline" onClick={() => setRedo(true)}>Crear otro perfil</Button>
        </div>
      </div>
    );
  }

  const complete = step >= PROFILE_STEPS.length;
  const state: OrbState = voice.listening ? "listening" : m.isPending || voice.preparing ? "thinking" : voice.speaking ? "speaking" : "idle";

  return (
    <div className="mx-auto max-w-6xl">
      <Header />
      <div className="mb-5 flex items-center gap-3">
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-spore transition-[width] duration-300" style={{ width: `${(Math.min(step + 1, PROFILE_STEPS.length) / PROFILE_STEPS.length) * 100}%` }} />
        </div>
        <span className="shrink-0 text-xs text-muted-foreground">{complete ? "Perfil activado" : `${step + 1} de ${PROFILE_STEPS.length} · ${PROFILE_STEPS[step]}`}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <section className="min-w-0">
          <div className="flex flex-col items-center pb-3">
            <Orb state={state} size={96} onClick={() => voice.supported.listen && (voice.listening ? voice.stopListening() : voice.listen())} />
            <Button type="button" variant="ghost" size="sm" className="mt-1" disabled={!voice.supported.listen || complete} aria-keyshortcuts="Alt+M" onClick={() => (voice.listening ? voice.stopListening() : voice.listen())}>
              {voice.listening ? <MicOff /> : <Mic />} {voice.listening ? "Detener voz" : "Responder por voz"}
            </Button>
            {voice.speaking && <Button type="button" variant="outline" size="sm" disabled={voice.preparing} onClick={voice.togglePause} aria-keyshortcuts="Alt+S" aria-label={voice.paused ? "Reanudar locución" : "Pausar locución"}>{voice.paused ? <Play /> : <Pause />}{voice.paused ? "Reanudar" : "Pausar voz"}</Button>}
            <p className="min-h-5 text-center text-xs text-muted-foreground">{voice.error || (voice.paused ? "Locución en pausa" : voice.listening ? "Te escucho…" : voice.preparing ? "Preparando la voz…" : voice.speaking ? "Myko está hablando" : "Myko está listo")}</p>
          </div>

          <VoiceCaptions {...voice} busy={m.isPending} busyLabel="Guardando tu perfil…" text={complete ? [...msgs].reverse().find((message) => message.who === "myko")?.text ?? "" : promptFor(step, p)} />

          <div ref={messagesRef} role="log" aria-label="Activación con Myko" aria-live="off" className="max-h-36 space-y-2 overflow-y-auto pr-1">
            {msgs.map((message, index) => (
              <div key={index} className={message.who === "you" ? "flex justify-end" : "flex"}>
                <p className={`max-w-[90%] animate-rise rounded-2xl px-3 py-2 text-sm ${message.who === "you" ? "bg-primary text-primary-foreground" : "glass"}`}>{message.text}</p>
              </div>
            ))}
            {m.isPending && <p className="glass inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-muted-foreground"><LoaderCircle className="size-4 animate-spin" /> Conectando tu nodo a la red…</p>}
          </div>

          {!complete && (
            <div className="mt-4 rounded-2xl glass p-4 sm:p-5">
              {step === 0 && (
                <form onSubmit={(event) => { event.preventDefault(); advance(`${p.name} · ${p.title}`); }} className="space-y-3">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Input autoFocus value={p.name} onChange={(event) => setP({ ...p, name: event.target.value })} placeholder="Tu nombre" aria-label="Tu nombre" />
                    <Input value={p.title} onChange={(event) => setP({ ...p, title: event.target.value })} placeholder="Tu puesto" aria-label="Tu puesto" />
                  </div>
                  <Continue disabled={!canContinueProfile(step, p)} />
                </form>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <ChoiceGroup label="¿En qué área vas a echar raíces?">
                    {Object.keys(TUTORS).map((area) => <Choice key={area} selected={p.area === area} onClick={() => setP({ ...p, area })}>{area}</Choice>)}
                  </ChoiceGroup>
                  <ChoiceGroup label="Tu avatar del bosque">
                    {AVATARS.map((avatar) => <Choice key={avatar} selected={p.avatar === avatar} onClick={() => setP({ ...p, avatar })} className="px-3 text-2xl">{avatar}</Choice>)}
                  </ChoiceGroup>
                  <Continue disabled={!canContinueProfile(step, p)} onClick={() => advance(`${p.area} · ${p.avatar}`)} />
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <ChoiceGroup label="Superpoderes · elige varios">
                    {suggestions.superpowers.map((item) => <Choice key={item} selected={p.superpowers.includes(item)} onClick={() => setP({ ...p, superpowers: toggleChoice(p.superpowers, item, 10) })}>{item}</Choice>)}
                  </ChoiceGroup>
                  <QuickAdd value={customPower} onChange={setCustomPower} onAdd={() => { if (customPower.trim()) setP({ ...p, superpowers: toggleChoice(p.superpowers, customPower.trim(), 10) }); setCustomPower(""); }} placeholder="Otra habilidad" label="Añadir otra habilidad" />
                  <ChoiceGroup label="Herramientas · elige varias">
                    {suggestions.tools.map((item) => <Choice key={item} selected={p.tools.includes(item)} onClick={() => setP({ ...p, tools: toggleChoice(p.tools, item, 15) })}>{item}</Choice>)}
                  </ChoiceGroup>
                  <QuickAdd value={customTool} onChange={setCustomTool} onAdd={() => { if (customTool.trim()) setP({ ...p, tools: toggleChoice(p.tools, customTool.trim(), 15) }); setCustomTool(""); }} placeholder="Otra herramienta" label="Añadir otra herramienta" />
                  <Continue onClick={() => advance([...p.superpowers, ...p.tools].join(" · ") || "Lo completaré después")} />
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <ChoiceGroup label="¿Qué te apasiona fuera del trabajo?">
                    {VIBES.map((item) => <Choice key={item} selected={p.vibe === item} onClick={() => setP({ ...p, vibe: item })}>{item}</Choice>)}
                  </ChoiceGroup>
                  <ChoiceGroup label="Tu ritual de trabajo">
                    {RITUALS.map((item) => <Choice key={item} selected={p.ritual === item} onClick={() => setP({ ...p, ritual: item })}>{item}</Choice>)}
                  </ChoiceGroup>
                  <ChoiceGroup label="¿Cómo prefieres colaborar?">
                    {COLLABORATION.map((item) => <Choice key={item} selected={p.collaborate === item} onClick={() => setP({ ...p, collaborate: item })}>{item}</Choice>)}
                  </ChoiceGroup>
                  <Input value={p.contact} onChange={(event) => setP({ ...p, contact: event.target.value })} placeholder="Correo o canal del equipo (opcional)" aria-label="Correo o canal del equipo" />
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <Back onClick={back} />
                    <Button onClick={() => advance("Activa mi nodo en la red")} disabled={m.isPending}>{m.isPending ? <LoaderCircle className="animate-spin" /> : <Sparkles />} Activar mi perfil</Button>
                  </div>
                </div>
              )}

              {step > 0 && step < 3 && <Back onClick={back} className="mt-3" />}
            </div>
          )}

          {complete && m.isSuccess && (
            <div className="mt-5 flex flex-wrap gap-3">
              <Button asChild><Link to="/asistente" search={{ agente: agentForTutor(tutor) }}>Hablar con {tutor} <ArrowRight /></Link></Button>
              <Button variant="outline" asChild><Link to="/ruta">Ver mi ruta</Link></Button>
            </div>
          )}
        </section>
        <aside className="lg:sticky lg:top-8 lg:self-start">
          <ProfileCard p={p} tutor={tutor} bio={bio} live />
        </aside>
      </div>
    </div>
  );
}

function Continue({ disabled = false, onClick }: { disabled?: boolean; onClick?: () => void }) {
  return <div className="flex justify-end"><Button type={onClick ? "button" : "submit"} onClick={onClick} disabled={disabled}>Continuar <ArrowRight /></Button></div>;
}

function Back({ onClick, className = "" }: { onClick: () => void; className?: string }) {
  return <Button type="button" variant="ghost" size="sm" onClick={onClick} className={className}><ArrowLeft /> Atrás</Button>;
}

function ChoiceGroup({ label, children }: { label: string; children: ReactNode }) {
  return <fieldset><legend className="mb-2 text-xs font-medium text-muted-foreground">{label}</legend><div className="flex flex-wrap gap-2">{children}</div></fieldset>;
}

function Choice({ selected, onClick, children, className = "" }: { selected: boolean; onClick: () => void; children: ReactNode; className?: string }) {
  return <button type="button" aria-pressed={selected} onClick={onClick} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs transition-colors ${selected ? "border-spore bg-spore/15 text-foreground" : "text-muted-foreground hover:border-spore hover:text-foreground"} ${className}`}>{selected && <Check className="size-3" />}{children}</button>;
}

function QuickAdd({ value, onChange, onAdd, placeholder, label }: { value: string; onChange: (value: string) => void; onAdd: () => void; placeholder: string; label: string }) {
  return <div className="flex gap-2"><Input value={value} onChange={(event) => onChange(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); onAdd(); } }} placeholder={placeholder} aria-label={placeholder} className="h-9 text-xs" /><Button type="button" variant="outline" size="icon" className="size-9 shrink-0" onClick={onAdd} disabled={!value.trim()} aria-label={label}><Plus /></Button></div>;
}

function Header() {
  return (
    <header className="mb-5 animate-rise">
      <p className="text-xs uppercase tracking-[0.2em] text-spore">Tu nodo en la red</p>
      <h1 className="mt-2 font-display text-3xl md:text-5xl">Activa tu perfil</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">Cuatro pasos, menos de un minuto. Myko construye tu carta profesional y humana mientras eliges.</p>
      <div className="mt-3"><SensoryButton /></div>
    </header>
  );
}

function ProfileCard({ p, tutor, bio, live }: { p: ProfileDraft; tutor: string; bio: string; live: boolean }) {
  return (
    <div className="overflow-hidden rounded-2xl glass">
      <div className="relative h-20 bg-linear-to-br from-moss/60 via-spore/30 to-amber/30">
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

function Row({ icon, label, items }: { icon: ReactNode; label: string; items: string[] }) {
  return (
    <div className="flex items-start gap-2 text-muted-foreground">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <div className="min-w-0"><p className="text-xs">{label}</p><div className="mt-1 flex flex-wrap gap-1">{items.length ? items.map((item) => <span key={item} className="rounded-full bg-secondary px-2 py-0.5 text-xs text-foreground">{item}</span>) : "—"}</div></div>
    </div>
  );
}
