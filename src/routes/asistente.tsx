import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff, UserRound, Send, Volume2, VolumeX, BookMarked, Radar } from "lucide-react";
import { ask } from "@/lib/brain.functions";
import { brainQuery } from "@/lib/brain-query";
import { seo } from "@/lib/seo";
import { startsProfileInterview } from "@/lib/profile-intent";
import { prepareChatHistory } from "@/lib/chat-history";
import { useVoice } from "@/hooks/use-voice";
import { Orb, type OrbState } from "@/components/brain/Orb";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export const Route = createFileRoute("/asistente")({
  head: () => seo("Asistente Vivaz", "Habla o chatea con Myko, el segundo cerebro de Mycelium."),
  component: Assistant,
});

type Msg = { role: "user" | "assistant"; text: string; sources?: { title: string; version: number; author: string }[]; gap?: string };

const FOCUS = ["Nuevo integrante (general)", "Ingeniería", "Producto", "Ventas (Truffle)", "Marketing (Spore)", "Operaciones y Soporte"];
const HUMOR_LABEL = ["Sobrio", "Vivaz", "Modo fiesta fúngica"];
const SUGGESTIONS = ["¿Qué significa 'Vault as ground truth'?", "¿Con quién hablo antes de contactar un cliente enterprise?", "¿Qué hago en mi primera semana?", "¿Cuál es la política de vacaciones?"];

function Assistant() {
  const navigate = Route.useNavigate();
  const [messages, setMessages] = useState<Msg[]>([
    { role: "assistant", text: "¡Hola! Soy Myko, la red subterránea que lo conecta todo. Toca la esfera para hablarme o escríbeme abajo. ¿Por dónde empezamos?" },
  ]);
  const [input, setInput] = useState("");
  const [humor, setHumor] = useState(1);
  const [focus, setFocus] = useState(FOCUS[0] ?? "Nuevo integrante (general)");
  const [voiceOn, setVoiceOn] = useState(true);
  const qc = useQueryClient();
  const askFn = useServerFn(ask);
  const endRef = useRef<HTMLDivElement>(null);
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
        return;
      }
      const r = res.result;
      setMessages((m) => [...m, { role: "assistant", text: r.answer, sources: r.sources, ...(r.documented ? {} : { gap: r.contact }) }]);
      if (voiceOn) voice.speak(r.answer);
      if (!r.documented) void qc.invalidateQueries({ queryKey: ["brain"] });
    },
    onError: () => setMessages((m) => [...m, { role: "assistant", text: "Uy, se me enredaron las hifas. Intenta de nuevo." }]),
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
    voice.stopSpeaking();
    const history = prepareChatHistory(messages);
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    mutation.mutate({ data: { question: q, history, humor, focus } });
  };

  const voice = useVoice(send);
  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, [messages, mutation.isPending]);

  const state: OrbState = voice.listening ? "listening" : mutation.isPending ? "thinking" : voice.speaking ? "speaking" : "idle";
  const status = { idle: "Toca la esfera para hablar", listening: "Te escucho…", thinking: "Buscando en el Vault…", speaking: "Myko está hablando" }[state];

  return (
    <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
      <section className="flex min-h-[calc(100vh-6rem)] min-w-0 flex-col">
        <div className="flex flex-col items-center py-4">
          <Orb
            state={state}
            size={200}
            onClick={() => {
              if (!voice.supported.listen) return;
              if (voice.listening) voice.stopListening();
              else voice.listen();
            }}
          />
          <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
            {voice.interim || (voice.supported.listen ? status : "Tu navegador no admite voz; usa el chat.")}
          </p>
        </div>

        <div className="flex justify-start">
          <Button asChild variant="outline">
            <Link to="/perfil" search={{ nuevo: true }} onClick={() => voice.stopSpeaking()}>
              <UserRound className="size-4" /> Activar mi perfil
            </Link>
          </Button>
        </div>
        <div className="flex-1 space-y-4 py-4">
          {messages.map((m, i) => (
            <div key={i} className={m.role === "user" ? "flex justify-end" : "flex"}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-3 animate-rise ${m.role === "user" ? "bg-primary text-primary-foreground" : "glass"}`}>
                <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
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
          <div ref={endRef} />
        </div>

        {messages.length < 3 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {SUGGESTIONS.map((s) => (
              <button key={s} type="button" onClick={() => send(s)} className="rounded-full border px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-spore hover:text-foreground">{s}</button>
            ))}
          </div>
        )}
        <form
          className="sticky bottom-4 flex gap-2 rounded-2xl glass p-2"
          onSubmit={(e) => { e.preventDefault(); send(input); }}
        >
          <Button type="button" variant="ghost" size="icon" disabled={!voice.supported.listen} onClick={() => (voice.listening ? voice.stopListening() : voice.listen())} aria-label={voice.listening ? "Detener micrófono" : "Activar micrófono"}>
            {voice.listening ? <MicOff /> : <Mic />}
          </Button>
          <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Pregúntale a Myko…" className="border-0 bg-transparent focus-visible:ring-0" aria-label="Mensaje para Myko" />
          <Button type="submit" size="icon" disabled={!input.trim() || mutation.isPending} aria-label="Enviar"><Send /></Button>
        </form>
      </section>

      <aside className="space-y-5 lg:sticky lg:top-12 lg:self-start">
        <div className="rounded-2xl glass p-5">
          <p className="text-sm font-medium">Modo / rol</p>
          <Select value={focus} onValueChange={setFocus}>
            <SelectTrigger className="mt-2" aria-label="Modo o rol"><SelectValue /></SelectTrigger>
            <SelectContent>{FOCUS.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="rounded-2xl glass p-5">
          <div className="flex justify-between text-sm"><span className="font-medium">Humor</span><span className="text-amber">{HUMOR_LABEL[humor]}</span></div>
          <Slider className="mt-4" min={0} max={2} step={1} value={[humor]} onValueChange={(v) => setHumor(v[0] ?? 1)} aria-label="Nivel de humor" />
        </div>
        <div className="rounded-2xl glass p-5">
          <button type="button" onClick={() => { setVoiceOn((v) => !v); voice.stopSpeaking(); }} className="flex w-full items-center justify-between text-sm">
            <span className="font-medium">Respuesta en voz alta</span>
            {voiceOn ? <Volume2 className="size-4 text-spore" /> : <VolumeX className="size-4 text-muted-foreground" />}
          </button>
          <p className="mt-2 text-xs text-muted-foreground">Myko solo responde desde el Vault y cita manual, versión y autor.</p>
        </div>
      </aside>
    </div>
  );
}
