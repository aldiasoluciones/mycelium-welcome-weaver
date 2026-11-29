import { ArrowUpRight, Check, FileQuestion, GitBranch, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Pulse } from "@/lib/pulses";

export const pulseStatus: Record<string, string> = { pending: "Por analizar", ready: "Fuente verificada", gap: "Necesita una regla", resolved: "Revisada y resuelta", dismissed: "Descartada" };
export const pulseOrigin: Record<string, string> = { demo: "Caso de demo", manual: "Situación ingresada", radar: "Duda recurrente" };

export function PulseCard({ pulse, index, busy, onOpen }: { pulse: Pulse; index: number; busy?: boolean; onOpen: (pulse: Pulse) => void }) {
  return (
    <article className="pulse-card flex min-w-0 flex-col rounded-lg border bg-card p-5 sm:p-6">
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span className="flex items-center gap-2"><GitBranch className="size-4 text-spore" />{pulse.area}</span>
        <span className="font-mono text-muted-foreground">0{index + 1}</span>
      </div>
      <h3 className="mt-5 font-display text-xl leading-snug">{pulse.title}</h3>
      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{pulse.situation}</p>
      <div className="mb-5 mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
        <span className={pulse.status === "gap" ? "flex items-center gap-1 text-amber" : "flex items-center gap-1 text-spore"}>
          {pulse.status === "gap" ? <FileQuestion className="size-3" /> : pulse.status === "ready" || pulse.status === "resolved" ? <Check className="size-3" /> : null}
          {pulseStatus[pulse.status]}
        </span>
        <span className="text-muted-foreground">{pulseOrigin[pulse.origin]}</span>
      </div>
      <Button className="mt-auto w-full justify-between" variant={pulse.status === "gap" ? "outline" : "secondary"} onClick={() => onOpen(pulse)} disabled={busy}>
        {busy ? "Consultando el Vault…" : pulse.status === "pending" ? "Preparar respuesta" : "Revisar señal"}
        {busy ? <Loader2 className="animate-spin" /> : <ArrowUpRight />}
      </Button>
    </article>
  );
}