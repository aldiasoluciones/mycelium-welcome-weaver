import { useEffect, useRef, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { Mic, MicOff, Save, Radio } from "lucide-react";
import { toast } from "sonner";
import { saveJournal } from "@/lib/brain.functions";
import { defaultShift, journalInput, localDateTime, OBSERVATIONS, SHIFTS } from "@/lib/journal";
import type { Brain } from "@/lib/brain-query";
import { useVoice } from "@/hooks/use-voice";
import { useAnnouncements } from "@/hooks/use-announcements";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const fields = [
  { key: "activities", label: "Actividad registrada", placeholder: "Qué atendiste o revisaste durante el turno" },
  { key: "news", label: "Novedades y anomalías", placeholder: "Qué observaste, dónde y cuándo; sin suponer la causa" },
  { key: "handover", label: "Pendientes para el relevo", placeholder: "Qué queda pendiente y quién debe revisarlo" },
  { key: "lesson", label: "Lección del día", placeholder: "Un aprendizaje que vale la pena conservar" },
] as const;
type DictationField = typeof fields[number]["key"];

export function JournalForm({ profiles, onSaved, onCancel }: { profiles: Brain["profiles"]; onSaved: (id: string) => void; onCancel: () => void }) {
  const { announce } = useAnnouncements();
  const qc = useQueryClient();
  const save = useServerFn(saveJournal);
  const entryId = useRef<string | null>(null);
  const [date, setDate] = useState("");
  const [shift, setShift] = useState<string>("Mañana");
  const [author, setAuthor] = useState("");
  const [profileId, setProfileId] = useState("none");
  const [asset, setAsset] = useState("");
  const [observation, setObservation] = useState<string>("Sin anomalías");
  const [draft, setDraft] = useState({ activities: "", news: "", handover: "", lesson: "" });
  const [consent, setConsent] = useState(false);
  const [target, setTarget] = useState<DictationField>("news");
  const [validationError, setValidationError] = useState("");
  const [saving, setSaving] = useState(false);
  useEffect(() => { setDate(localDateTime()); setShift(defaultShift()); }, []);

  const voice = useVoice((text) => {
    setDraft((current) => ({ ...current, [target]: `${current[target]}${current[target] ? "\n" : ""}${text}` }));
    announce(`Dictado añadido a ${fields.find((field) => field.key === target)?.label ?? "la entrada"}.`);
  }, saving);

  const mutation = useMutation({
    mutationFn: save,
    onSuccess: async (result) => {
      await qc.invalidateQueries({ queryKey: ["brain"] });
      toast.success(result.pulse_id ? "Diario guardado. Hay una observación repetida por revisar." : "Diario guardado. Los agentes ya pueden consultarlo.");
      announce(result.pulse_id ? "Diario guardado. Se creó un pulso por observación repetida; requiere revisión humana." : "Diario guardado en el Vault y la Bitácora.");
      onSaved(result.id);
    },
    onError: () => { setSaving(false); toast.error("No se pudo guardar. Conservamos tu entrada para reintentar."); announce("No se pudo guardar el diario. Tu texto sigue disponible."); },
  });

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const parsedDate = new Date(date);
    if (!date || Number.isNaN(parsedDate.getTime())) { setValidationError("Indica una fecha y hora válida."); return; }
    entryId.current ??= crypto.randomUUID();
    const parsed = journalInput.safeParse({ id: entryId.current, occurred_at: parsedDate.toISOString(), shift, author, profile_id: profileId === "none" ? null : profileId, asset, observation, ...draft, shared_consent: consent });
    if (!parsed.success) { setValidationError("Completa responsable, activo y novedades; confirma que compartes esta entrada en la demo."); announce("Faltan datos o la confirmación para compartir la entrada."); return; }
    setValidationError("");
    voice.pauseConversation();
    setSaving(true);
    mutation.mutate({ data: parsed.data });
  }

  return (
    <form onSubmit={submit} className="min-w-0 space-y-6" aria-label="Registrar jornada">
      <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-display text-2xl">Tu jornada, en la memoria</h2><Button type="button" variant="ghost" onClick={() => { voice.pauseConversation(); onCancel(); }} disabled={saving}>Cancelar</Button></div>
      <fieldset disabled={saving} className="grid min-w-0 gap-4 sm:grid-cols-2">
        <div><Label htmlFor="journal-date">Fecha y hora del turno</Label><Input id="journal-date" type="datetime-local" required value={date} onChange={(event) => setDate(event.target.value)} className="mt-2 min-w-0" /><p className="mt-1 text-xs text-muted-foreground">Hora local · La fecha de guardado se conserva aparte.</p></div>
        <div><Label htmlFor="journal-shift">Turno</Label><Select value={shift} onValueChange={setShift} disabled={saving}><SelectTrigger id="journal-shift" className="mt-2"><SelectValue /></SelectTrigger><SelectContent>{SHIFTS.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div>
        <div><Label htmlFor="journal-profile">Perfil de colaborador</Label><Select value={profileId} onValueChange={(id) => { setProfileId(id); setAuthor(profiles.find((profile) => profile.id === id)?.name ?? ""); }} disabled={saving}><SelectTrigger id="journal-profile" className="mt-2"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="none">Indicar responsable</SelectItem>{profiles.map((profile) => <SelectItem key={profile.id} value={profile.id}>{profile.name}</SelectItem>)}</SelectContent></Select></div>
        <div><Label htmlFor="journal-author">Responsable declarado</Label><Input id="journal-author" required maxLength={100} value={author} onChange={(event) => { setAuthor(event.target.value); setProfileId("none"); }} className="mt-2" autoComplete="name" /></div>
        <div><Label htmlFor="journal-asset">Activo o equipo</Label><Input id="journal-asset" required maxLength={120} value={asset} onChange={(event) => setAsset(event.target.value)} className="mt-2" placeholder="Código o nombre del activo" /></div>
        <div><Label htmlFor="journal-observation">Tipo de observación</Label><Select value={observation} onValueChange={setObservation} disabled={saving}><SelectTrigger id="journal-observation" className="mt-2"><SelectValue /></SelectTrigger><SelectContent>{OBSERVATIONS.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div>
      </fieldset>

      <div className="sticky top-28 z-10 flex flex-wrap items-center gap-3 border-y border-border bg-background py-3 md:top-0">
        <div className="min-w-0 flex-1"><Label htmlFor="journal-dictation">Dictar en</Label><Select value={target} onValueChange={(value) => { if (fields.some((field) => field.key === value)) setTarget(value as DictationField); }} disabled={saving}><SelectTrigger id="journal-dictation" className="mt-1"><SelectValue /></SelectTrigger><SelectContent>{fields.map((field) => <SelectItem key={field.key} value={field.key}>{field.label}</SelectItem>)}</SelectContent></Select></div>
        <Button type="button" variant={voice.handsFree ? "default" : "outline"} className="mt-5" disabled={!voice.supported.listen || saving} onClick={() => voice.handsFree ? voice.pauseConversation() : voice.startConversation()}>{voice.handsFree ? <MicOff /> : <Mic />}{voice.handsFree ? "Detener dictado" : "Dictar"}</Button>
        {(voice.interim || voice.error || !voice.supported.listen) && <p className="basis-full text-sm text-muted-foreground" aria-live="off">{voice.error || voice.interim || "Dictado no disponible en este navegador. Puedes escribir."}</p>}
        {voice.handsFree && <p className="flex basis-full items-center gap-2 text-xs text-spore"><Radio className="size-3" />{voice.listening ? "Escuchando" : "Dictado activo"} · {fields.find((field) => field.key === target)?.label}</p>}
      </div>

      {fields.map((field) => <div key={field.key}><Label htmlFor={`journal-${field.key}`}>{field.label}{field.key === "news" ? " · Obligatorio" : " · Opcional"}</Label><Textarea id={`journal-${field.key}`} value={draft[field.key]} onChange={(event) => setDraft((current) => ({ ...current, [field.key]: event.target.value }))} onFocus={() => setTarget(field.key)} maxLength={field.key === "lesson" ? 1000 : 2000} required={field.key === "news"} disabled={saving} rows={3} placeholder={field.placeholder} className="mt-2" /></div>)}
      <div className="border-t pt-4"><div className="flex items-start gap-3"><Checkbox id="journal-consent" checked={consent} onCheckedChange={(value) => setConsent(value === true)} disabled={saving} className="mt-1" /><Label htmlFor="journal-consent" className="min-w-0 text-sm leading-relaxed">Acepto compartir esta entrada con los visitantes y agentes de la demo. No incluiré datos personales sensibles ni información confidencial de planta.</Label></div><p className="mt-3 text-xs text-amber">Registro declarado, pendiente de validación. No autoriza intervención ni arranque.</p></div>
      {validationError && <p className="text-sm text-destructive">{validationError}</p>}
      <Button type="submit" disabled={saving || !consent} className="w-full sm:w-auto"><Save />{saving ? "Guardando jornada…" : "Guardar jornada y relevo"}</Button>
    </form>
  );
}