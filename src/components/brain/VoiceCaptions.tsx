import { Captions, Ear, LoaderCircle, MessageCircle, Volume2, VolumeX } from "lucide-react";
import { useSensory } from "@/hooks/use-sensory";
import { captionsVisible } from "@/lib/voice-captions";

type Props = {
  caption: string;
  interim: string;
  listening: boolean;
  speaking: boolean;
  preparing: boolean;
  busy: boolean;
  error: string;
  text: string;
  busyLabel?: string;
  speaker?: string;
  paused?: boolean;
};

export function VoiceCaptions({ caption, interim, listening, speaking, preparing, busy, error, text, busyLabel = "Consultando el Vault…", speaker = "Myko", paused = false }: Props) {
  const { preferences, audioAllowed } = useSensory();
  if (!captionsVisible(preferences.captions, audioAllowed, listening || speaking || busy || !!error)) return null;
  const label = error ? "Micrófono no disponible" : listening ? "Te escucho" : busy ? busyLabel : preparing ? "Preparando la voz…" : paused ? "Locución en pausa" : speaking ? `${speaker} está hablando` : !audioAllowed ? `${speaker} · Sin audio` : `${speaker} · Por escrito`;
  const Icon = error ? Ear : listening ? Ear : busy || preparing ? LoaderCircle : speaking ? Volume2 : !audioAllowed ? VolumeX : MessageCircle;
  const content = error || (listening ? interim || "…" : busy || preparing ? "…" : speaking ? caption || "…" : text);
  return <section aria-label={`Subtítulos de ${speaker}`} aria-live="off" className="my-2 min-w-0 shrink-0 border-l-2 border-spore bg-secondary px-3 py-2">
    <div className="mb-1 flex items-center gap-2 text-xs font-medium text-spore"><Icon className="size-4 shrink-0" aria-hidden="true" /><span>{label}</span><Captions className="ml-auto size-4 shrink-0" aria-hidden="true" /></div>
    <div tabIndex={0} role="region" aria-label={listening ? "Transcripción de tu voz" : `Texto de ${speaker}`} className="max-h-24 overflow-y-auto overscroll-contain whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground">{content}</div>
  </section>;
}