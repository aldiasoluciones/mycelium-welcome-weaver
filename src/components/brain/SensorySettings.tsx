import { useId } from "react";
import { Accessibility, Check, Eye, Leaf, Sparkles, VolumeX } from "lucide-react";
import { useSensory } from "@/hooks/use-sensory";
import { DEFAULT_SENSORY, SENSORY_MODES, usesReadableFont, type TextSize } from "@/lib/sensory";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const ICONS = { standard: Sparkles, calm: Leaf, contrast: Eye, visual: VolumeX };

export function SensoryButton({ compact = false }: { compact?: boolean }) {
  const { preferences, setOpen } = useSensory();
  const mode = SENSORY_MODES.find((item) => item.id === preferences.mode);
  return <Button type="button" variant="outline" className="min-h-11 max-w-full whitespace-normal" onClick={() => setOpen(true)} aria-label="Ajustar sintonía sensorial y accesibilidad" aria-haspopup="dialog" aria-keyshortcuts="Alt+A" title={mode?.name}>
    <Accessibility className="shrink-0" /><span>{compact ? "Sintonía sensorial" : `Sintonía sensorial · ${mode?.name}`}</span>
  </Button>;
}

export function SensorySettings() {
  const { preferences, update, open, setOpen, restoreFocus, storageAvailable } = useSensory();
  const id = useId();
  return <Dialog open={open} onOpenChange={setOpen}>
    <DialogContent onCloseAutoFocus={(event) => { event.preventDefault(); restoreFocus(); }} className="max-h-[90dvh] w-[calc(100%_-_2rem)] overflow-y-auto rounded-lg p-5 sm:p-6">
      <DialogHeader className="pr-7 text-left">
        <DialogTitle className="font-display text-2xl">Sintonía sensorial</DialogTitle>
        <DialogDescription>Tu forma de conectar con la red.</DialogDescription>
      </DialogHeader>
      <RadioGroup value={preferences.mode} onValueChange={(value) => {
        const mode = SENSORY_MODES.find((item) => item.id === value);
        if (mode) update({ ...preferences, mode: mode.id });
      }} aria-label="Modo sensorial" className="gap-2">
        {SENSORY_MODES.map((mode) => {
          const Icon = ICONS[mode.id];
          return <label key={mode.id} htmlFor={`${id}-${mode.id}`} className={`flex min-h-16 cursor-pointer items-center gap-3 rounded-lg border p-3 ${preferences.mode === mode.id ? "border-primary bg-secondary" : "border-border"}`}>
            <Icon className="size-5 shrink-0 text-primary" aria-hidden="true" />
            <span className="min-w-0 flex-1"><span id={`${id}-${mode.id}-name`} className="block text-sm font-medium">{mode.name}</span><span id={`${id}-${mode.id}-detail`} className="mt-1 block text-xs leading-relaxed text-muted-foreground">{mode.detail}</span></span>
            <RadioGroupItem id={`${id}-${mode.id}`} value={mode.id} aria-labelledby={`${id}-${mode.id}-name`} aria-describedby={`${id}-${mode.id}-detail`} className="size-5 shrink-0" />
          </label>;
        })}
      </RadioGroup>
      <fieldset className="min-w-0 border-t border-border pt-3">
        <legend className="pr-3 text-sm font-medium">Tamaño de texto</legend>
        <RadioGroup aria-label="Tamaño de texto" value={preferences.textSize} onValueChange={(value) => {
          if (value === "normal" || value === "large" || value === "larger") update({ ...preferences, textSize: value });
        }} className="flex flex-wrap gap-2">
          {([["normal", "Normal"], ["large", "Grande"], ["larger", "Extra grande"]] satisfies [TextSize, string][]).map(([value, label]) => <label key={value} htmlFor={`${id}-${value}`} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm"><RadioGroupItem id={`${id}-${value}`} value={value} />{label}</label>)}
        </RadioGroup>
      </fieldset>
      <div className="flex items-center justify-between gap-4 border-t border-border pt-3">
        <label htmlFor={`${id}-font`} className="min-w-0 text-sm font-medium">Tipografía de alta legibilidad<span className="mt-1 block text-xs font-normal text-muted-foreground">Atkinson Hyperlegible</span></label>
        <Switch id={`${id}-font`} checked={usesReadableFont(preferences)} onCheckedChange={(checked) => update({ ...preferences, typography: checked ? "readable" : "brand" })} />
      </div>
      <fieldset className="min-w-0 border-t border-border pt-3">
        <legend className="pr-3 text-sm font-medium">Subtítulos de Myko</legend>
        <RadioGroup aria-label="Visibilidad de subtítulos" value={preferences.captions ?? "auto"} onValueChange={(value) => {
          if (value === "auto" || value === "always" || value === "off") update({ ...preferences, captions: value });
        }} className="flex flex-wrap gap-2">
          {([["auto", "Automáticos"], ["always", "Siempre visibles"], ["off", "Desactivados"]] as const).map(([value, label]) => <label key={value} htmlFor={`${id}-captions-${value}`} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm"><RadioGroupItem id={`${id}-captions-${value}`} value={value} aria-label={label} />{label}</label>)}
        </RadioGroup>
      </fieldset>
      <section aria-labelledby={`${id}-shortcuts`} className="border-t border-border pt-3">
        <h3 id={`${id}-shortcuts`} className="text-sm font-medium">Atajos de teclado</h3>
        <dl className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-2 text-xs text-muted-foreground">
          <dt><kbd className="rounded border border-border bg-secondary px-2 py-1 text-foreground">Alt + 1 / 2 / 3</kbd></dt><dd>Myko, El Radar y El Vault</dd>
          <dt><kbd className="rounded border border-border bg-secondary px-2 py-1 text-foreground">Alt + M</kbd></dt><dd>Activar o pausar el micrófono</dd>
          <dt><kbd className="rounded border border-border bg-secondary px-2 py-1 text-foreground">Alt + S</kbd></dt><dd>Pausar o reanudar la locución</dd>
          <dt><kbd className="rounded border border-border bg-secondary px-2 py-1 text-foreground">Escape</kbd></dt><dd>Detener voz y micrófono</dd>
        </dl>
      </section>
      <p role="status" className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground"><Check className="size-4 shrink-0 text-primary" />{storageAvailable ? "Preferencias guardadas solo en este navegador. No se comparten con el equipo." : "Preferencias aplicadas en esta sesión. Este navegador no permite guardarlas."}</p>
      <div className="flex flex-wrap justify-between gap-2">
        <Button type="button" variant="ghost" className="min-h-11" onClick={() => update(DEFAULT_SENSORY)}>Restablecer</Button>
        <DialogClose asChild><Button type="button" className="min-h-11">Listo <Check /></Button></DialogClose>
      </div>
    </DialogContent>
  </Dialog>;
}