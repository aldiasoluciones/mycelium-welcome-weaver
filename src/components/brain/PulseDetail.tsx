import { Link } from "@tanstack/react-router";
import { Check, Copy, ExternalLink, FileQuestion, Loader2, RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { canResolvePulse, sourcesAreCurrent, type Pulse } from "@/lib/pulses";
import { pulseOrigin, pulseStatus } from "./PulseCard";
import { INDUSTRIAL_AREA } from "@/lib/maintenance";

export function PulseDetail({ pulse, docs, analyzing, deciding, onClose, onAnalyze, onDecide }: {
  pulse: Pulse | undefined; docs: { id: string; version: number; content: string }[];
  analyzing: boolean; deciding: boolean; onClose: () => void;
  onAnalyze: (pulse: Pulse) => void; onDecide: (pulse: Pulse, action: "resolved" | "dismissed") => void;
}) {
  const current = pulse ? sourcesAreCurrent(pulse.sources, docs) : false;
  const terminal = pulse?.status === "resolved" || pulse?.status === "dismissed";
  return (
    <Dialog open={Boolean(pulse)} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto rounded-lg p-6 sm:p-8">
        {pulse && <>
          <DialogHeader>
            <p className="mb-3 text-xs text-spore">{pulse.area} · {pulseOrigin[pulse.origin]}</p>
            <DialogTitle className="pr-4 font-display text-2xl leading-tight">{pulse.title}</DialogTitle>
            <DialogDescription className="pt-2 leading-relaxed">{pulse.situation}</DialogDescription>
          </DialogHeader>
          {analyzing ? <p className="flex items-center gap-3 py-8 text-muted-foreground" role="status"><Loader2 className="size-5 animate-spin text-spore" />Myko está contrastando la situación con el Vault…</p> : <>
            <div className="border-y py-5">
              <p className="mb-3 flex items-center gap-2 text-xs text-amber">{pulse.status === "gap" ? <FileQuestion className="size-4" /> : <Check className="size-4" />}{pulseStatus[pulse.status]}</p>
              <p className="whitespace-pre-line text-base leading-relaxed">{pulse.answer || "Esta situación aún no tiene una respuesta preparada."}</p>
              {pulse.contact && <p className="mt-4 text-sm text-muted-foreground">Referente sugerido: <span className="text-foreground">{pulse.contact}</span></p>}
            </div>
            {pulse.sources.map((s) => (
              <div key={`${s.id}-${s.quote}`} className="border-l-2 border-spore pl-4">
                <blockquote className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground">“{s.quote}”</blockquote>
                <p className="mt-2 text-xs text-spore">{s.title} · v{s.version} · {s.author}</p>
                <Button variant="link" size="sm" asChild className="mt-1 h-auto p-0"><Link to="/vault" search={{ doc: s.id }}>Leer fuente <ExternalLink /></Link></Button>
              </div>
            ))}
            {pulse.sources.length > 0 && !current && <p className="text-sm text-amber" role="alert">La fuente cambió desde este análisis. Vuelve a contrastarla antes de actuar.</p>}
            <p className="text-xs text-muted-foreground">{pulse.area === INDUSTRIAL_AREA ? "Revisión documental humana. No acredita reparación ni autoriza intervención o arranque del equipo." : "Propuesta para revisión humana. No se han enviado mensajes ni cambiado permisos externos."}</p>
            <div className="flex flex-wrap gap-2 border-t pt-4">
              {!terminal && canResolvePulse(pulse) && current && <Button disabled={deciding} onClick={() => onDecide(pulse, "resolved")}><Check />{deciding ? "Guardando…" : pulse.area === INDUSTRIAL_AREA ? "Confirmar revisión documental" : "Confirmar resolución"}</Button>}
              {!terminal && <Button variant="outline" disabled={deciding || analyzing} onClick={() => onAnalyze(pulse)}><RefreshCw />{pulse.analyzed_at ? "Reanalizar" : "Consultar Vault"}</Button>}
              {pulse.answer && <Button variant="ghost" size="icon" aria-label="Copiar respuesta y fuentes" title="Copiar respuesta y fuentes" onClick={async () => {
                try { await navigator.clipboard.writeText(`${pulse.answer}\n${pulse.sources.map((s) => `${s.title} · v${s.version} · ${s.author}\n${s.quote}`).join("\n")}`); toast.success("Respuesta y fuentes copiadas."); }
                catch { toast.error("No se pudo copiar la respuesta."); }
              }}><Copy /></Button>}
              {pulse.status === "gap" && <Button variant="outline" asChild><Link to="/vault">Documentar en el Vault <FileQuestion /></Link></Button>}
              {!terminal && <Button variant="ghost" disabled={deciding} onClick={() => onDecide(pulse, "dismissed")}>Descartar</Button>}
            </div>
          </>}
        </>}
      </DialogContent>
    </Dialog>
  );
}