import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Heart, ShieldCheck, Pause, Play, RotateCcw, Droplets, HandHeart, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/brain/AppSidebar";
import { useAnnouncements } from "@/hooks/use-announcements";
import { CARE_BREAKS, careResult, careCheckSchema, parsePrivateCare, type CareCheck } from "@/lib/care";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/cuidado")({
  head: () => seo("Cuidado personal · Al Día", "Un espacio privado para escuchar cómo llegas al turno, hacer pausas accesibles y cuidar tu bienestar en Al Día."),
  component: CarePage,
});

const CHECK_KEY = "mycelium-care-check";
const NOTE_KEY = "mycelium-care-note";
const questions = [
  { key: "rest", title: "¿Cómo descansaste?", choices: ["Bien", "A medias", "Poco"] },
  { key: "body", title: "¿Cómo se siente tu cuerpo?", choices: ["Cómodo", "Algo cansado", "Muy cansado o con malestar"] },
  { key: "attention", title: "¿Cómo está tu atención?", choices: ["Despejada", "Algo dispersa", "Me cuesta concentrarme"] },
] as const;
const values = ["good", "mixed", "poor"] as const;

function CarePage() {
  const { announce } = useAnnouncements();
  const [check, setCheck] = useState<Partial<CareCheck>>({});
  const [result, setResult] = useState<ReturnType<typeof careResult> | null>(null);
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");
  const [selectedBreak, setSelectedBreak] = useState(0);
  const pause = CARE_BREAKS[selectedBreak] ?? CARE_BREAKS[0];
  const [seconds, setSeconds] = useState<number>(CARE_BREAKS[0].seconds);
  const [running, setRunning] = useState(false);
  const deadline = useRef(0);
  const [reminder, setReminder] = useState(false);
  const [minutes, setMinutes] = useState(30);
  const [waterNotice, setWaterNotice] = useState(false);

  useEffect(() => {
    try {
      const saved = parsePrivateCare(localStorage.getItem(CHECK_KEY));
      if (saved) { setCheck(saved); setResult(careResult(saved)); }
      const savedNote = localStorage.getItem(NOTE_KEY);
      if (savedNote && savedNote.length <= 600) setNote(savedNote);
    } catch { /* Storage may be unavailable; the check still works without it. */ }
  }, []);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => {
      const remaining = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setSeconds(remaining);
      if (remaining === 0) { setRunning(false); announce("Pausa terminada. Puedes descansar más si lo necesitas."); }
    }, 250);
    return () => window.clearInterval(interval);
  }, [running, announce]);

  useEffect(() => {
    if (!reminder) return;
    const interval = window.setInterval(() => {
      setWaterNotice(true);
      announce("Recordatorio: considera una pausa y agua en una zona permitida.");
    }, minutes * 60_000);
    return () => window.clearInterval(interval);
  }, [reminder, minutes, announce]);

  function review() {
    const parsed = careCheckSchema.safeParse(check);
    if (!parsed.success) return;
    const next = careResult(parsed.data);
    setResult(next); announce(`${next.title}. ${next.message}`);
  }

  function saveCheck() {
    const parsed = careCheckSchema.safeParse(check);
    if (!parsed.success) return;
    try { localStorage.setItem(CHECK_KEY, JSON.stringify(parsed.data)); setNotice("Chequeo guardado solo en este dispositivo."); announce("Chequeo guardado solo en este dispositivo."); }
    catch { setNotice("No se pudo guardar. Tu chequeo sigue disponible mientras permanezcas aquí."); }
  }

  function clearPrivate() {
    try { localStorage.removeItem(CHECK_KEY); localStorage.removeItem(NOTE_KEY); }
    catch { setNotice("No se pudo borrar el almacenamiento del dispositivo."); return; }
    setCheck({}); setResult(null); setNote(""); setNotice("Tus datos de cuidado fueron borrados de este dispositivo."); announce("Datos privados borrados.");
  }

  return <div className="mx-auto max-w-5xl">
    <PageHeader kicker="AL DÍA / ESPACIO HUMANO" title="Cuidarte también es avanzar">
      <p>Tu bienestar, a tu ritmo.</p>
    </PageHeader>
    <div className="flex items-start gap-3 border-y py-4 text-sm text-muted-foreground"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-spore" /><p>Privado: no se envía al equipo, al Vault ni a los agentes. Solo se guarda si tú lo eliges. No es una evaluación médica ni una autorización para trabajar.</p></div>

    <section className="border-b py-8" aria-labelledby="check-title">
      <h2 id="check-title" className="flex items-center gap-3 font-display text-2xl"><Heart className="size-6 text-amber" />¿Cómo llegas hoy?</h2>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        {questions.map((q) => <fieldset key={q.key} className="min-w-0"><legend className="mb-3 font-medium">{q.title}</legend><div className="space-y-2">{q.choices.map((label, index) => {
          const value = values[index];
          if (!value) return null;
          return <label key={value} className={`flex min-h-12 cursor-pointer items-center gap-3 rounded-md border p-3 text-sm ${check[q.key] === value ? "border-spore bg-secondary" : "border-border"}`}><input type="radio" name={q.key} value={value} checked={check[q.key] === value} onChange={() => { setCheck((previous) => ({ ...previous, [q.key]: value })); setResult(null); setNotice(""); }} className="size-4 shrink-0 accent-primary" /><span>{label}</span></label>;
        })}</div></fieldset>)}
      </div>
      <Button className="mt-6" onClick={review} disabled={!careCheckSchema.safeParse(check).success}><Heart />Revisar mi cuidado</Button>
      {result && <div className="mt-5 border-l-4 border-spore pl-4" data-care-level={result.level}><h3 className={`font-display text-xl ${result.level === "support" ? "text-amber" : "text-spore"}`}>{result.title}</h3><p className="mt-2 max-w-2xl text-sm leading-relaxed">{result.message}</p><Button variant="outline" className="mt-4 h-auto min-h-12 whitespace-normal" onClick={saveCheck}>Guardar chequeo en este dispositivo</Button></div>}
      {notice && <p className="mt-3 text-sm text-muted-foreground">{notice}</p>}
    </section>

    <section className="border-b py-8" aria-labelledby="break-title">
      <h2 id="break-title" className="font-display text-2xl">Una pausa para ti</h2>
      <div className="mt-4 flex flex-wrap gap-2">{CARE_BREAKS.map((item, index) => <Button key={item.id} variant={selectedBreak === index ? "secondary" : "outline"} aria-pressed={selectedBreak === index} className="h-auto min-h-12 whitespace-normal" onClick={() => { setSelectedBreak(index); setRunning(false); setSeconds(item.seconds); }}>{item.title}</Button>)}</div>
      <div className="mt-6 grid gap-6 sm:grid-cols-[1fr_auto]">
        <ol className="max-w-2xl space-y-4">{pause.steps.map((step, index) => <li key={step} className="flex gap-3 text-sm leading-relaxed"><span className="font-mono text-spore">0{index + 1}</span><span>{step}</span></li>)}</ol>
        <div className="flex flex-col items-center gap-3"><p role="timer" aria-label={`${seconds} segundos restantes`} className="w-36 text-center font-display text-5xl tabular-nums">{Math.floor(seconds / 60)}:{(seconds % 60).toString().padStart(2, "0")}</p><div className="flex gap-2"><Button variant="outline" aria-label={running ? "Pausar pausa" : "Iniciar pausa"} title={running ? "Pausar" : "Iniciar"} size="icon" disabled={seconds === 0} onClick={() => { if (!running) { deadline.current = Date.now() + seconds * 1000; announce("Pausa iniciada, sin audio."); } setRunning(!running); }}>{running ? <Pause /> : <Play />}</Button><Button variant="ghost" size="icon" aria-label="Reiniciar pausa" title="Reiniciar" onClick={() => { setRunning(false); setSeconds(pause.seconds); }}><RotateCcw /></Button></div><p className="text-xs text-muted-foreground">{seconds === 0 ? "Pausa terminada" : running ? "A tu ritmo" : "Sin audio"}</p></div>
      </div>
      <p className="mt-5 text-xs text-muted-foreground">Puedes hacerlas sentado, de pie o sin movimientos. No fuerces estiramientos ni retires protección obligatoria.</p>
    </section>

    <section className="grid gap-8 border-b py-8 lg:grid-cols-2">
      <div><h2 className="flex items-center gap-3 font-display text-2xl"><Droplets className="size-6 text-spore" />Hidratación y postura</h2><p className="mt-3 text-sm leading-relaxed text-muted-foreground">Busca agua y cambia de postura en una zona permitida cuando lo necesites. Respeta cualquier indicación de salud y las normas de planta.</p><label className="mt-4 flex min-h-12 items-center gap-3 text-sm"><input type="checkbox" checked={reminder} onChange={(e) => { setReminder(e.target.checked); setWaterNotice(false); }} className="size-4 accent-primary" />Recordarme mientras esta página esté abierta</label><label className="mt-2 flex flex-wrap items-center gap-3 text-sm">Cada <select aria-label="Intervalo del recordatorio" className="rounded-md border bg-background px-3 py-2" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))}><option value={15}>15 minutos</option><option value={30}>30 minutos</option><option value={60}>60 minutos</option></select></label>{waterNotice && <div className="mt-4 border-l-2 border-spore pl-3"><p className="text-sm">¿Necesitas agua o cambiar de postura?</p><Button variant="ghost" onClick={() => setWaterNotice(false)}>Entendido</Button></div>}</div>
      <div><h2 className="flex items-center gap-3 font-display text-2xl"><HandHeart className="size-6 text-amber" />Reconocer lo bueno</h2><label htmlFor="care-note" className="mt-3 block text-sm text-muted-foreground">Algo que agradeces de tu equipo o de ti hoy</label><textarea id="care-note" value={note} maxLength={600} onChange={(e) => setNote(e.target.value)} className="mt-3 min-h-28 w-full rounded-md border bg-background p-3 text-sm" placeholder="Hoy quiero reconocer…" /><Button variant="outline" disabled={!note.trim()} className="mt-3 h-auto min-h-12 whitespace-normal" onClick={() => { try { localStorage.setItem(NOTE_KEY, note.trim()); setNotice("Nota privada guardada en este dispositivo; no se envió al equipo."); announce("Nota privada guardada."); } catch { setNotice("No se pudo guardar la nota en este dispositivo."); } }}>Guardar nota privada</Button><p className="mt-2 text-xs text-muted-foreground">Esta nota no se publica ni se envía.</p></div>
    </section>
    <footer className="flex flex-wrap items-center justify-between gap-3 py-6"><p className="max-w-xl text-xs text-muted-foreground">En dispositivos compartidos, borra tus datos al terminar. Si hay malestar intenso o una emergencia, sigue el protocolo de planta y busca atención profesional.</p><Button variant="ghost" onClick={clearPrivate}><Trash2 />Borrar mis datos de cuidado</Button></footer>
  </div>;
}