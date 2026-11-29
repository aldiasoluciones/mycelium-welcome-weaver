import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, UserRound, Send, Volume2, VolumeX, BookMarked, Radar, Settings2, Pause, Map, Swords } from "lucide-react";
import { ask } from "@/lib/brain.functions";
import { brainQuery } from "@/lib/brain-query";
import { seo } from "@/lib/seo";
import { startsProfileInterview } from "@/lib/profile-intent";
import { prepareChatHistory } from "@/lib/chat-history";
import { useVoice } from "@/hooks/use-voice";
import { useSensory } from "@/hooks/use-sensory";
import { Orb, type OrbState } from "@/components/brain/Orb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EasyReading } from "@/components/brain/EasyReading";
import { useAnnouncements } from "@/hooks/use-announcements";
import { VoiceCaptions } from "@/components/brain/VoiceCaptions";

export const Route = createFileRoute("/asistente")({
  head: () => seo("Asistente Vivaz", "Habla o chatea con Myko, el segundo cerebro de Mycelium."),
  component: Assistant,
});

type Msg = { role: "user" | "assistant"; text: string; sources?: { title: string; version: number; author: string }[]; gap?: string };

const FOCUS = ["Nuevo integrante (general)", "Ingeniería", "Producto", "Ventas (Truffle)", "Marketing (Spore)", "Operaciones y Soporte"];
const HUMOR_LABEL = ["Sobrio", "Vivaz", "Modo fiesta fúngica"];
const SUGGESTIONS = ["¿Qué significa 'Vault as ground truth'?", "¿Con quién hablo antes de contactar un cliente enterprise?", "¿Qué hago en mi primera semana?", "¿Cuál es la política de vacaciones?"];

function Assistant() {
  const { announce } = useAnnouncements();
  const { audioAllowed, reducedMotion } = useSensory();
  const navigate = Route.useNavigate();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "¡Hola! Soy Myko, la red subterránea que lo conecta todo. ¿Activamos tu perfil o exploramos el Vault?" },
  ]);
  const [input, setInput] = useState("");
  const [humor, setHumor] = useState(1);
  const [focus, setFocus] = useState(FOCUS[0] ?? "Nuevo integrante (general)");
  const [voiceOn, setVoiceOn] = useState(true);
  const qc = useQueryClient();
  const askFn = useServerFn(ask);
  const messagesRef = useRef<HTMLDivElement>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const brain = useQuery(brainQuery);
  const needsProfile = brain.data ? brain.data.profiles.length === 0 : false;
  useEffect(() => {
    if (needsProfile) setMessages((m) => (m.length === 1 ? [{ role: "assistant", text: "¡Hola! Soy Myko. Antes de todo, activemos tu perfil en un minuto: toca el aviso de arriba y arrancamos con tu nombre." }] : m));
  }, [needsProfile]);

  const mutation = useMutation({
    mutationFn: askFn,
    onSuccess: (res) => {
      if (!res.ok) {
        setMessages((m) => [...m, { role: "assistant", text: res.error }]);
        announce(res.error);
        return;
      }
      const r = res.result;
      setMessages((m) => [...m, { role: "assistant", text: r.answer, sources: r.sources, ...(r.documented ? {} : { gap: r.contact }) }]);
      const citations = r.sources.map((source) => `${source.title}, versión ${source.version}, autor ${source.author}`).join("; ");
      announce(`Respuesta de Myko.${voiceOn && audioAllowed ? "" : ` ${r.answer}`} ${citations ? `Fuentes: ${citations}.` : ""}${r.documented ? "" : ` Información no documentada.${r.contact ? ` Referente: ${r.contact}.` : ""}`}`);
      if (voiceOn && audioAllowed) voice.speak(r.answer);
      if (!r.documented) void qc.invalidateQueries({ queryKey: ["brain"] });
    },
    onError: () => { setMessages((m) => [...m, { role: "assistant", text: "Uy, se me enredaron las hifas. Intenta de nuevo." }]); announce("No se pudo obtener la respuesta. Intenta de nuevo."); },
  });

  const send = (text: string) => {
    const q = text.trim();
    if (!q || mutation.isPending) return;
    if (needsProfile || startsProfileInterview(q)) {
      voice.stopListening();
      voice.stopSpeaking();
      void navigate({ to: "/perfil", search: { nuevo: true } });
      return;
    }
    voice.stopListening();
    voice.stopSpeaking();
    const history = prepareChatHistory(messages);
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    mutation.mutate({ data: { question: q, history, humor, focus } });
  };

  const voice = useVoice(send, mutation.isPending);
  useEffect(() => {
    const pane = messagesRef.current;
    pane?.scrollTo({ top: pane.scrollHeight, behavior: reducedMotion ? "instant" : "smooth" });
  }, [messages, mutation.isPending, reducedMotion]);

  const state: OrbState = voice.listening ? "listening" : (mutation.isPending || voice.preparing) ? "thinking" : voice.speaking ? "speaking" : "idle";
  const status = voice.error || (voice.preparing ? "Preparando la voz…" : { idle: voice.handsFree ? "Seguimos conversando" : "Myko está listo", listening: "Te escucho…", thinking: "Buscando en el Vault…", speaking: "Myko está hablando" }[state]);
  useEffect(() => {
    if (voice.listening) announce("Myko te está escuchando.");
    else if (mutation.isPending) announce("Myko está buscando en el Vault.");
    else if (voice.error) announce(voice.error);
  }, [voice.listening, mutation.isPending, voice.error, announce]);
  const toggleConversation = () => voice.handsFree ? voice.pauseConversation() : voice.startConversation();

  return (
    <div className="relative mx-auto grid h-[calc(100dvh-11rem)] min-h-80 max-w-6xl gap-6 md:h-[calc(100dvh-10rem)] lg:grid-cols-[minmax(0,1fr)_280px]">
      <section className="flex min-h-0 min-w-0 flex-col">
        <header className="flex shrink-0 items-center gap-3 border-b border-border pb-3">
          <div className="shrink-0"><Orb state={state} size={72} onClick={toggleConversation} /></div>
          <div className="min-w-0 flex-1">
            <h1 className="font-display text-2xl">Myko</h1>
            <p className="break-words text-sm text-muted-foreground">
              {voice.interim || (voice.supported.listen ? status : "Voz no disponible; seguimos por chat.")}
            </p>
          </div>
          <Button type="button" variant={voice.handsFree ? "secondary" : "outline"} size="icon" disabled={!voice.supported.listen} onClick={toggleConversation} aria-pressed={voice.handsFree} aria-label={voice.handsFree ? "Pausar manos libres" : "Iniciar manos libres"} title={voice.handsFree ? "Pausar manos libres" : "Iniciar manos libres"}>
            {voice.handsFree ? <Pause /> : <Mic />}
          </Button>
          <Button type="button" variant="ghost" size="icon" className="lg:hidden" onClick={() => setSettingsOpen((v) => !v)} aria-label="Ajustes de Myko" aria-expanded={settingsOpen}><Settings2 /></Button>
        </header>

        <VoiceCaptions {...voice} busy={mutation.isPending} text={[...messages].reverse().find((message) => message.role === "assistant")?.text ?? ""} />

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
        <div ref={messagesRef} role="log" aria-live="off" aria-label="Conversación con Myko" className="min-h-0 flex-1 space-y-4 overflow-y-auto overscroll-contain py-3 pr-2">
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 animate-rise ${m.role === "user" ? "bg-primary text-primary-foreground" : "glass"}`}>
                {m.role === "assistant" && i > 0 ? <EasyReading input={{ kind: "answer", text: m.text }} onActivate={() => voice.stopSpeaking()} original={<p className="whitespace-pre-wrap break-words leading-relaxed">{m.text}</p>} /> : <p className="whitespace-pre-wrap break-words leading-relaxed">{m.text}</p>}
                {m.sources && m.sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.sources.map((s, j) => (
                      <span key={j} className="inline-flex items-center gap-1 rounded-full border border-spore/40 px-2.5 py-1 text-xs text-spore">
                        <BookMarked className="size-3" /> {s.title} · v{s.version} · {s.author}
                      </span>
                    ))}
                  </div>
                )}
                {m.gap !== undefined && (
                  <div className="mt-3 rounded-xl border border-amber/40 p-3 text-xs">
                    <p className="flex items-center gap-1 font-medium text-amber"><Radar className="size-3" /> Vacío de información detectado</p>
                    {m.gap && <p className="mt-1 text-muted-foreground">Referente sugerido: {m.gap}</p>}
                    <Link to="/vault" className="mt-1 inline-block text-amber underline">Crear la nota en el Vault</Link>
                  </div>
                )}
              </div>
            </div>
          ))}
          {mutation.isPending && <div className="glass inline-block rounded-2xl px-4 py-3 text-muted-foreground">Myko está pensando…</div>}


        {messages.length < 3 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <Button key={s} type="button" variant="outline" size="sm" onClick={() => send(s)} className="h-auto whitespace-normal text-left text-xs">{s}</Button>
            ))}
          </div>
        )}
        </div>
        <form
          className="flex shrink-0 gap-2 rounded-lg border border-border bg-card p-2"
          onSubmit={(e) => { e.preventDefault(); send(input); }}
        >
          <Button type="button" variant="ghost" size="icon" disabled={!voice.supported.listen} onClick={toggleConversation} aria-label={voice.handsFree ? "Pausar micrófono" : "Activar micrófono"} title={voice.handsFree ? "Pausar micrófono" : "Activar micrófono"}>
            {voice.handsFree ? <MicOff /> : <Mic />}
          </Button>
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pregúntale a Myko…" className="border-0 bg-transparent focus-visible:ring-0" aria-label="Mensaje para Myko" />
          <Button type="submit" size="icon" disabled={!input.trim() || mutation.isPending} aria-label="Enviar"><Send /></Button>
        </form>
      </section>

      <aside className={`${settingsOpen ? "block" : "hidden"} absolute right-0 top-24 z-30 max-h-[70dvh] w-72 max-w-full space-y-5 overflow-y-auto rounded-lg border border-border bg-background p-4 lg:static lg:block lg:max-h-full lg:w-auto lg:border-0 lg:p-0`}>
        <div className="border-b border-border pb-5">
          <p className="text-sm font-medium">Modo / rol</p>
          <Select value={focus} onValueChange={setFocus}>
            <SelectTrigger className="mt-2" aria-label="Modo o rol"><SelectValue /></SelectTrigger>
            <SelectContent>{FOCUS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="border-b border-border pb-5">
          <div className="flex justify-between text-sm"><span className="font-medium">Humor</span><span className="text-amber">{HUMOR_LABEL[humor]}</span></div>
          <Slider className="mt-4" min={0} max={2} step={1} value={[humor]} onValueChange={(v) => setHumor(v[0] ?? 1)} aria-label="Nivel de humor" />
        </div>
        <div className="border-b border-border pb-5">
          <Button type="button" variant="ghost" disabled={!audioAllowed} aria-pressed={voiceOn && audioAllowed} onClick={() => { setVoiceOn((v) => !v); voice.stopSpeaking(); }} className="flex w-full items-center justify-between px-0 text-sm">
            <span className="font-medium">Respuesta en voz alta</span>
            {voiceOn && audioAllowed ? <Volume2 className="size-4 text-spore" /> : <VolumeX className="size-4 text-muted-foreground" />}
          </Button>
          {!audioAllowed && <p className="mt-2 text-xs text-muted-foreground">Audio desactivado por tu sintonía sensorial.</p>}
          <p className="mt-2 text-xs text-muted-foreground">Myko solo responde desde el Vault y cita manual, versión y autor.</p>
        </div>
      </aside>
    </div>
  );
}
