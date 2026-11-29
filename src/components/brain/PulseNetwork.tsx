import { Check, GitBranch } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Pulse } from "@/lib/pulses";

export function PulseNetwork({ pulses, resolved, onSelect }: { pulses: Pulse[]; resolved: number; onSelect?: (pulse: Pulse) => void }) {
  return (
    <div className="pulse-network relative grid min-h-40 grid-cols-[1fr_80px_1fr] items-center gap-2 py-6 sm:grid-cols-[1fr_140px_1fr]" aria-label="Flujo de señales hacia el Vault">
      <svg className="pointer-events-none absolute inset-0 h-full w-full text-border" viewBox="0 0 600 180" preserveAspectRatio="none" aria-hidden="true">
        <path d="M110 35 C210 35 210 90 300 90 M110 90 H300 M110 145 C210 145 210 90 300 90 M300 90 C400 90 400 55 490 55 M300 90 C400 90 400 125 490 125" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path className="pulse-filament" d="M110 145 C210 145 210 90 300 90 C400 90 400 55 490 55" fill="none" strokeWidth="2" />
      </svg>
      <div className="relative z-10 space-y-3">
        {(pulses.length ? pulses.slice(0, 3) : [null]).map((pulse, i) => (
          <Button key={pulse?.id ?? "quiet"} variant="ghost" className="h-9 max-w-full justify-start bg-background px-2 text-xs text-muted-foreground hover:text-foreground" onClick={() => pulse && onSelect?.(pulse)} disabled={!onSelect || !pulse}>
            <GitBranch className={i === 0 ? "text-amber" : "text-spore"} /><span className="truncate">{pulse?.area ?? "Red en calma"}</span>
          </Button>
        ))}
      </div>
      <div className="relative z-10 flex aspect-square items-center justify-center rounded-full border border-spore/40 bg-background text-center">
        <div><GitBranch className="mx-auto size-6 text-spore sm:size-8" /><span className="mt-2 block font-display text-sm sm:text-lg">Vault</span></div>
      </div>
      <div className="relative z-10 space-y-6 text-right text-xs sm:text-sm">
        <p className="inline-flex items-center gap-2 bg-background py-2 text-spore"><Check className="size-4" />{resolved} revisadas</p>
        <p className="bg-background py-2 text-muted-foreground">Juicio humano<br /><span className="text-amber">antes de actuar</span></p>
      </div>
    </div>
  );
}