import { useId, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { BookOpen, List, RotateCcw } from "lucide-react";
import { easyReading } from "@/lib/brain.functions";
import type { EasyReadingInput } from "@/lib/easy-reading";
import { useAnnouncements } from "@/hooks/use-announcements";
import { Button } from "@/components/ui/button";

export function EasyReading({ input, original, onActivate }: { input: EasyReadingInput; original: React.ReactNode; onActivate?: () => void }) {
  const [active, setActive] = useState(false);
  const id = useId();
  const read = useServerFn(easyReading);
  const { announce } = useAnnouncements();
  const reading = useQuery({
    queryKey: ["easy-reading", input], enabled: active,
    staleTime: Infinity, gcTime: 15 * 60 * 1000, retry: false,
    queryFn: async () => {
      announce("Preparando lectura fácil.");
      const response = await read({ data: input });
      if (!response.ok) { announce("No se pudo preparar la lectura fácil. El original sigue disponible."); throw new Error(response.error); }
      announce(`Lectura fácil lista. ${response.result.points.map((point) => point.text).join(" ")}`);
      return response.result;
    },
  });
  return <div className="min-w-0">
    <Button type="button" variant={active ? "secondary" : "outline"} size="sm" className="mb-3 max-w-full whitespace-normal" aria-pressed={active} aria-controls={id} onClick={() => {
      setActive(!active);
      if (!active) onActivate?.();
      else announce("Texto original disponible.");
    }}>{active ? <BookOpen /> : <List />}{active ? "Ver original" : "Lectura fácil"}</Button>
    <div id={id}>
      {active ? <div className="easy-reading space-y-3">
        <p className="text-xs text-muted-foreground">Lectura fácil · resumen de apoyo</p>
        {reading.isFetching && <p className="text-muted-foreground">Preparando tres puntos…</p>}
        {reading.isError && <div className="space-y-2"><p className="text-sm text-destructive">{reading.error.message}</p><Button type="button" variant="outline" size="sm" onClick={() => void reading.refetch()}><RotateCcw /> Reintentar</Button></div>}
        {reading.data && <ul className="list-disc space-y-3 pl-5">{reading.data.points.map((point, index) => <li key={index} className="break-words leading-relaxed">
          <p>{point.text}</p><details className="mt-1 text-xs text-muted-foreground"><summary className="cursor-pointer py-2">Fragmento del original</summary><blockquote className="border-l-2 border-primary pl-3 whitespace-pre-wrap">{point.quote}</blockquote></details>
        </li>)}</ul>}
      </div> : original}
    </div>
  </div>;
}