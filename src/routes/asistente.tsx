import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, UserRound, Send, Volume2, VolumeX, BookMarked, Radar, Settings2, Pause, Play, Map, Swords } from "lucide-react";
import { ask } from "@/lib/brain.functions";
import { brainQuery } from "@/lib/brain-query";
import { seo } from "@/lib/seo";
import { startsProfileInterview } from "@/lib/profile-intent";
import { prepareChatHistory } from "@/lib/chat-history";
import { useVoice } from "@/hooks/use-voice";
import { useSensory } from "@/hooks/use-sensory";
import { useInteractionShortcuts } from "@/hooks/use-interaction-shortcuts";
import { Orb, type OrbState } from "@/components/brain/Orb";
import { AgentSelector } from "@/components/brain/AgentSelector";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { EasyReading } from "@/components/brain/EasyReading";
import { useAnnouncements } from "@/hooks/use-announcements";
import { VoiceCaptions } from "@/components/brain/VoiceCaptions";
import { getAgent, isAgentId, type Agent, type AgentId } from "@/lib/agents";
import { INDUSTRIAL_SUGGESTIONS } from "@/lib/maintenance";

export const Route = createFileRoute("/asistente")({
  head: () => seo("Agentes de Mycelium · Al Día", "Consulta a Bolete sobre mantenimiento industrial y conversa con la colonia usando fuentes citadas del Vault."),
  validateSearch: (search: Record<string, unknown>): { agente?: AgentId } => {
    const agent = search["agente"];
    return isAgentId(agent) ? { agente: agent } : {};
  },
  component: Assistant,
});

type Msg = { role: "user" | "assistant"; text: string; agent?: string; sources?: { title: string; version: number; author: string }[]; gap?: string };

const HUMOR_LABEL = ["Sobrio", "Vivaz", "Modo fiesta fúngica"];
const SUGGESTIONS = ["¿Qué significa 'Vault as ground truth'?", "¿Con quién hablo antes de contactar un cliente enterprise?", "¿Qué hago en mi primera semana?", "¿Cuál es la política de vacaciones?"];

function greeting(agent: Agent, needsProfile: boolean) {
  if (agent.id === "myko") return needsProfile
    ? "¡Hola! Soy Myko. Antes de todo, activemos tu perfil en un minuto: toca Mi perfil y arrancamos con tu nombre."
    : "¡Hola! Soy Myko, la red subterránea que lo conecta todo. ¿Activamos tu perfil o exploramos el Vault?";
  return `¡Hola! Soy ${agent.name}. ${agent.description} ¿Qué quieres resolver?`;
}

function Assistant() {
  const { announce } = useAnnouncements();
  const { audioAllowed, reducedMotion } = useSensory();
  const navigate = Route.useNavigate();
  const { agente } = Route.useSearch();
  const agentId = agente ?? "myko";
  const agent = getAgent(agentId);
  const [messages, setMessages] = useState<Msg[]>([{ role: "assistant", text: greeting(agent, false), agent: agent.name }]);
  const [input, setInput] = useState("");
  const [humor, setHumor] = useState(1);
  const [voiceOn, setVoiceOn] = useState(true);
  const qc = useQueryClient();
  const askFn = useServerFn(ask);
  const messagesRef = useRef<HTMLDivElement>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const brain = useQuery(brainQuery);
  const needsProfile = brain.data ? brain.data.profiles.length === 0 : false;

  useEffect(() => {
    setMessages((current) => current.length === 1 ? [{ role: "assistant", text: greeting(agent, needsProfile), agent: agent.name }] : current);
  }, [agent, needsProfile]);

  const mutation = useMutation({
    mutationFn: askFn,
    onSuccess: (res) => {
      if (!res.ok) {
        setMessages((current) => [...current, { role: "assistant", text: res.error, agent: agent.name }]);
        announce(res.error);
        return;
      }
      const result = res.result;
      setMessages((current) => [...current, { role: "assistant", text: result.answer, agent: agent.name, sources: result.sources, ...(result.documented ? {} : { gap: result.contact }) }]);
      const citations = result.sources.map((source) => `${source.title}, versión ${source.version}, autor ${source.author}`).join("; ");
      announce(`Respuesta de ${agent.name}.${voiceOn && audioAllowed ? "" : ` ${result.answer}`} ${citations ? `Fuentes: ${citations}.` : ""}${result.documented ? "" : ` Información no documentada.${result.contact ? ` Referente: ${result.contact}.` : ""}`}`);
      if (voiceOn && audioAllowed) voice.speak(result.answer);
      if (!result.documented) void qc.invalidateQueries({ queryKey: ["brain"] });
    },
    onError: () => {
      setMessages((current) => [...current, { role: "assistant", text: "Uy, se me enredaron las hifas. Intenta de nuevo.", agent: agent.name }]);
      announce("No se pudo obtener la respuesta. Intenta de nuevo.");
    },
  });

  const send = (text: string) => {
    const question = text.trim();
    if (!question || mutation.isPending) return;
    if (needsProfile || startsProfileInterview(question)) {
      voice.stopListening();
      voice.stopSpeaking();
      void navigate({ to: "/perfil", search: { nuevo: true } });
      return;
    }
    voice.stopListening();
    voice.stopSpeaking();
    const history = prepareChatHistory(messages);
    setMessages((current) => [...current, { role: "user", text: question }]);
    setInput("");
    mutation.mutate({ data: { question, history, humor, agent: agentId } });
  };

  const voice = useVoice(send, mutation.isPending);
  const toggleConversation = () => voice.handsFree ? voice.pauseConversation() : voice.startConversation();
  useInteractionShortcuts({
    onMicrophone: toggleConversation,
    onSpeech: voice.togglePause,
    onCancel: voice.pauseConversation,
  });

  useEffect(() => {
    const pane = messagesRef.current;
    pane?.scrollTo({ top: pane.scrollHeight, behavior: reducedMotion ? "instant" : "smooth" });
  }, [messages, mutation.isPending, reducedMotion]);

  const state: OrbState = voice.listening ? "listening" : (mutation.isPending || voice.preparing) ? "thinking" : voice.speaking && !voice.paused ? "speaking" : "idle";
  const status = voice.error || (voice.paused ? "Locución en pausa" : voice.preparing ? "Preparando la voz…" : { idle: voice.handsFree ? "Seguimos conversando" : `${agent.name} está listo`, listening: "Te escucho…", thinking: "Buscando en el Vault…", speaking: `${agent.name} está hablando` }[state]);
  useEffect(() => {
    if (voice.listening) announce(`${agent.name} te está escuchando.`);
    else if (mutation.isPending) announce(`${agent.name} está buscando en el Vault.`);
    else if (voice.error) announce(voice.error);
  }, [voice.listening, mutation.isPending, voice.error, announce, agent.name]);

  const selectAgent = (id: AgentId) => {
    if (id === agentId || mutation.isPending) return;
    const next = getAgent(id);
    voice.stopListening();
    voice.stopSpeaking();
    announce(`${next.name} seleccionado. ${next.description}`);
    void navigate({ to: "/asistente", search: { agente: id }, replace: true, resetScroll: false });
  };

  return (
    <div className="relative mx-auto grid h-[calc(100dvh-11rem)] min-h-80 max-w-6xl gap-6 md:h-[calc(100dvh-10rem)] lg:grid-cols-[minmax(0,1fr)_280px]">
      <section className="flex min-h-0 min-w-0 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-border pb-3">
          <div className="shrink-0"><Orb state={state} size={72} onClick={toggleConversation} /></div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl">{agent.avatar} {agent.name}</h1>
            <p className="break-words text-sm text-muted-foreground">
              {voice.interim || (voice.supported.listen ? status : "Voz no disponible; seguimos por chat.")}
            </p>
          </div>
          {voice.speaking && <Button type="button" variant="outline" size="icon" disabled={voice.preparing} onClick={voice.togglePause} aria-label={voice.paused ? "Reanudar locución" : "Pausar locución"} aria-keyshortcuts="Alt+S" title={voice.paused ? "Reanudar locución (Alt+S)" : "Pausar locución (Alt+S)"}>
            {voice.paused ? <Play /> : <Pause />}
          </Button>}
          <Button type="button" variant={voice.handsFree ? "secondary" : "outline"} size="icon" disabled={!voice.supported.listen} onClick={toggleConversation} aria-pressed={voice.handsFree} aria-keyshortcuts="Alt+M" aria-label={voice.handsFree ? "Pausar manos libres" : "Iniciar manos libres"} title={voice.handsFree ? "Pausar manos libres (Alt+M)" : "Iniciar manos libres (Alt+M)"}>
            {voice.handsFree ? <Pause /> : <Mic />}
          </Button>
          <Button type="button" variant="ghost" size="icon" className="lg:hidden" onClick={() => setSettingsOpen((value) => !value)} aria-label={`Ajustes de ${agent.name}`} aria-expanded={settingsOpen}><Settings2 /></Button>
        </header>

        <AgentSelector value={agentId} onChange={selectAgent} disabled={mutation.isPending} />
        <VoiceCaptions {...voice} busy={mutation.isPending} speaker={agent.name} text={[...messages].reverse().find((message) => message.role === "assistant")?.text ?? ""} />

        <div className="flex shrink-0 flex-wrap items-center gap-2 py-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/perfil" search={{ nuevo: true }} onClick={() => voice.stopSpeaking()}>
              <UserRound className="size-4" /> Mi perfil
            </Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/ruta" onClick={() => voice.stopSpeaking()}><Map className="size-4" /> Mi ruta</Link>
          </Button>
          <Button asChild variant="ghost" size="sm">
            <Link to="/simulador" onClick={() => voice.stopSpeaking()}><Swords className="size-4" /> Practicar</Link>
          </Button>
          {(brain.data?.pulseStats.pending ?? 0) > 0 && <Button asChild variant="ghost" size="sm"><Link to="/pulsos"><Radar className="size-4" />{brain.data?.pulseStats.pending} pulsos por revisar</Link></Button>}
        </div>
        <div ref={messagesRef} role="log" aria-live="off" aria-label={`Conversación con ${agent.name}`} className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain py-3 pr-2">
          {messages.map((message, index) => (
            <div key={index} className={message.role === "user" ? "flex justify-end" : "flex"}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 animate-rise ${message.role === "user" ? "bg-primary text-primary-foreground" : "glass"}`}>
                {message.agent && <p className="mb-1 text-xs font-medium text-spore">{message.agent}</p>}
                {message.role === "assistant" && index > 0 ? <EasyReading input={{ kind: "answer", text: message.text }} onActivate={() => voice.stopSpeaking()} original={<p className="whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>} /> : <p className="whitespace-pre-wrap break-words leading-relaxed">{message.text}</p>}
                {message.sources && message.sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {message.sources.map((source, sourceIndex) => (
                      <span key={sourceIndex} className="inline-flex items-center gap-1 rounded-full border border-spore/40 px-2.5 py-1 text-xs text-spore">
                        <BookMarked className="size-3" /> {source.title} · v{source.version} · {source.author}
                      </span>
                    ))}
                  </div>
                )}
                {message.gap !== undefined && (
                  <div className="mt-3 rounded-xl border border-amber/40 p-3 text-xs">
                    <p className="flex items-center gap-1 font-medium text-amber"><Radar className="size-3" /> Vacío de información detectado</p>
                    {message.gap && <p className="mt-1 text-muted-foreground">Referente sugerido: {message.gap}</p>}
                    <Link to="/vault" className="mt-1 inline-block text-amber underline">Crear la nota en el Vault</Link>
                  </div>
                )}
              </div>
            </div>
          ))}
          {mutation.isPending && <div className="glass inline-block rounded-2xl px-4 py-3 text-muted-foreground">{agent.name} está pensando…</div>}
          {messages.length < 3 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {(agentId === "bolete" ? INDUSTRIAL_SUGGESTIONS : SUGGESTIONS).map((suggestion) => (
                <Button key={suggestion} type="button" variant="outline" size="sm" onClick={() => send(suggestion)} className="h-auto whitespace-normal text-left text-xs">{suggestion}</Button>
              ))}
            </div>
          )}
        </div>
        <form className="flex shrink-0 gap-2 rounded-lg border border-border bg-card p-2" onSubmit={(event) => { event.preventDefault(); send(input); }}>
          <Button type="button" variant="ghost" size="icon" disabled={!voice.supported.listen} onClick={toggleConversation} aria-keyshortcuts="Alt+M" aria-label={voice.handsFree ? "Pausar micrófono" : "Activar micrófono"} title={voice.handsFree ? "Pausar micrófono (Alt+M)" : "Activar micrófono (Alt+M)"}>
            {voice.handsFree ? <MicOff /> : <Mic />}
          </Button>
          <Input value={input} onChange={(event) => setInput(event.target.value)} placeholder={`Pregúntale a ${agent.name}…`} className="border-0 bg-transparent focus-visible:ring-0" aria-label={`Mensaje para ${agent.name}`} />
          <Button type="submit" size="icon" disabled={!input.trim() || mutation.isPending} aria-label="Enviar"><Send /></Button>
        </form>
      </section>

      <aside className={`${settingsOpen ? "block" : "hidden"} absolute right-0 top-24 z-30 max-h-[70dvh] w-72 max-w-full space-y-5 overflow-y-auto rounded-lg border border-border bg-background p-4 lg:static lg:block lg:max-h-full lg:w-auto lg:border-0 lg:p-0`}>
        <div className="border-b border-border pb-5">
          <p className="text-sm font-medium">{agent.area}</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{agent.description}</p>
          <p className="mt-3 text-xs text-muted-foreground">Todas las respuestas citan manual, versión y autor del Vault.</p>
        </div>
        <div className="border-b border-border pb-5">
          <div className="flex justify-between text-sm"><span className="font-medium">Humor</span><span className="text-amber">{HUMOR_LABEL[humor]}</span></div>
          <Slider className="mt-4" min={0} max={2} step={1} value={[humor]} onValueChange={(value) => setHumor(value[0] ?? 1)} aria-label="Nivel de humor" />
        </div>
        <div className="border-b border-border pb-5">
          <Button type="button" variant="ghost" disabled={!audioAllowed} aria-pressed={voiceOn && audioAllowed} onClick={() => { setVoiceOn((value) => !value); voice.stopSpeaking(); }} className="flex w-full items-center justify-between px-0 text-sm">
            <span className="font-medium">Respuesta en voz alta</span>
            {voiceOn && audioAllowed ? <Volume2 className="size-4 text-spore" /> : <VolumeX className="size-4 text-muted-foreground" />}
          </Button>
          {!audioAllowed && <p className="mt-2 text-xs text-muted-foreground">Audio desactivado por tu sintonía sensorial.</p>}
          <p className="mt-3 text-xs leading-relaxed text-muted-foreground">Alt+M: micrófono · Alt+S: pausa de voz · Escape: detener.</p>
        </div>
      </aside>
    </div>
  );
}
