import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function MetaFields({ author, reason, onAuthor, onReason }: { author: string; reason: string; onAuthor: (v: string) => void; onReason: (v: string) => void }) {
  return (
    <div className="grid gap-3 rounded-xl border border-amber/30 p-3 sm:grid-cols-2">
      <div><Label htmlFor="meta-author">Autor del cambio</Label><Input id="meta-author" value={author} onChange={(e) => onAuthor(e.target.value)} className="mt-1" /></div>
      <div><Label htmlFor="meta-reason">Motivo del cambio</Label><Input id="meta-reason" value={reason} onChange={(e) => onReason(e.target.value)} className="mt-1" placeholder="¿Por qué cambia?" /></div>
    </div>
  );
}
