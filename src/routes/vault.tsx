import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useMemo, useState } from "react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import { Plus, Pencil, Search, Radar } from "lucide-react";
import { brainQuery } from "@/lib/brain-query";
import { saveDoc } from "@/lib/brain.functions";
import { seo } from "@/lib/seo";
import { PageHeader } from "@/components/brain/AppSidebar";
import { VaultNavigation } from "@/components/brain/VaultNavigation";
import { MetaFields } from "@/components/brain/MetaFields";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { EasyReading } from "@/components/brain/EasyReading";
import { useAnnouncements } from "@/hooks/use-announcements";
import { JOURNAL_CATEGORY } from "@/lib/journal";

export const Route = createFileRoute("/vault")({
  head: () => seo("Vault técnico · Mycelium Al Día", "Memoria técnica industrial, hojas de vida y documentos versionados; ejemplos diferenciados de procedimientos aprobados."),
  validateSearch: (search: Record<string, unknown>): { doc?: string } => typeof search["doc"] === "string" ? { doc: search["doc"] } : {},
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Vault,
});

function Vault() {
  const { announce } = useAnnouncements();
  const { doc } = Route.useSearch();
  const { data } = useSuspenseQuery(brainQuery);
  const qc = useQueryClient();
  const save = useServerFn(saveDoc);
  const [q, setQ] = useState("");
  const [selId, setSelId] = useState<string | null>(doc ?? data.docs.find((d) => d.category !== JOURNAL_CATEGORY)?.id ?? null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({ title: "", category: "Manual", content: "" });
  const [author, setAuthor] = useState("");
  const [reason, setReason] = useState("");
  const list = useMemo(() => data.docs.filter((d) => d.category !== JOURNAL_CATEGORY && `${d.title} ${d.category} ${d.content}`.toLowerCase().includes(q.toLowerCase())), [data.docs, q]);
  const sel = data.docs.find((d) => d.id === selId) ?? null;
  const openGaps = data.gaps.filter((g) => g.status === "open");

  const m = useMutation({
    mutationFn: save,
    onSuccess: async (r) => {
      await qc.invalidateQueries({ queryKey: ["brain"] });
      setSelId(r.id); setEditing(false); setReason("");
      toast.success(`Guardado v${r.version}. Myko ya lo conoce.`);
      announce(`Manual guardado. Versión ${r.version}. Myko ya lo conoce.`);
    },
    onError: () => { toast.error("No se pudo guardar."); announce("No se pudo guardar el manual. Tus cambios siguen disponibles."); },
  });

  const startEdit = (fromGap?: string) => {
    if (fromGap !== undefined) { setSelId(null); setDraft({ title: fromGap, category: "FAQ", content: `# ${fromGap}\n\n` }); }
    else if (sel) setDraft({ title: sel.title, category: sel.category, content: sel.content });
    else setDraft({ title: "", category: "Manual", content: "" });
    setEditing(true);
  };

  return (
    <div className="mx-auto max-w-7xl">
      <PageHeader kicker="Al Día / Memoria técnica" title="El Vault">Manuales y memoria de planta. Los documentos DEMO están pendientes de validación y no autorizan trabajo real.</PageHeader>
      <VaultNavigation active="manuals" openGaps={openGaps.length} />
      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="space-y-4">
          <div className="relative"><Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar en el Vault" className="pl-9" aria-label="Buscar en el Vault" /></div>
          <Button variant="outline" className="w-full" onClick={() => { setSelId(null); startEdit(); }}><Plus /> Nuevo manual</Button>
          <ul className="space-y-1">
            {list.map((d) => (
              <li key={d.id}>
                <Button type="button" variant="ghost" onClick={() => { setSelId(d.id); setEditing(false); announce(`Manual abierto: ${d.title}, versión ${d.version}, autor ${d.author}.`); }} className={`h-auto w-full flex-col items-start whitespace-normal rounded-lg px-3 py-2 text-left text-sm transition-colors ${d.id === selId ? "bg-secondary" : "hover:bg-secondary/60"}`}>
                  <span className="block">{d.title}</span><span className="text-xs text-muted-foreground">{d.category} · v{d.version}</span>
                </Button>
              </li>
            ))}
          </ul>
          {openGaps.length > 0 && (
            <div className="rounded-2xl border border-amber/40 p-4">
              <p className="flex items-center gap-2 text-sm font-medium text-amber"><Radar className="size-4" /> Radar de vacíos</p>
              <ul className="mt-3 space-y-2">
                {openGaps.slice(0, 5).map((g) => (
                  <li key={g.id}><button type="button" onClick={() => startEdit(g.question)} className="text-left text-xs text-muted-foreground hover:text-foreground">“{g.question}” <span className="text-amber">×{g.count}</span></button></li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <article className="min-w-0 rounded-2xl glass p-6 md:p-8">
          {editing ? (
            <div className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-[1fr_200px]">
                <div><Label htmlFor="doc-title">Título</Label><Input id="doc-title" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} className="mt-1" /></div>
                <div><Label htmlFor="doc-cat">Categoría</Label><Input id="doc-cat" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })} className="mt-1" /></div>
              </div>
              <div className="grid gap-4 xl:grid-cols-2">
                <div><Label htmlFor="doc-content">Contenido (markdown)</Label><Textarea id="doc-content" value={draft.content} onChange={(e) => setDraft({ ...draft, content: e.target.value })} rows={18} className="mt-1 font-mono text-sm" /></div>
                <div className="prose-vault hidden max-h-[440px] overflow-y-auto rounded-xl border p-4 xl:block"><ReactMarkdown>{draft.content}</ReactMarkdown></div>
              </div>
              <MetaFields author={author} reason={reason} onAuthor={setAuthor} onReason={setReason} />
              <div className="flex gap-2">
                <Button disabled={!draft.title || !author || !reason || m.isPending} onClick={() => m.mutate({ data: { ...(sel ? { id: sel.id } : {}), ...draft, author, reason } })}>{m.isPending ? "Guardando…" : "Guardar al instante"}</Button>
                <Button variant="ghost" onClick={() => setEditing(false)}>Cancelar</Button>
              </div>
            </div>
          ) : sel ? (
            <>
              <div className="mb-6 flex flex-wrap items-center gap-3 border-b pb-4 text-xs text-muted-foreground">
                <span className="rounded-full bg-secondary px-2.5 py-1 text-spore">{sel.category}</span>
                <span>v{sel.version}</span><span>· {sel.author}</span><span>· {new Date(sel.updated_at).toLocaleDateString("es")}</span>
                {sel.category !== JOURNAL_CATEGORY && <Button size="sm" variant="outline" className="ml-auto" onClick={() => startEdit()}><Pencil /> Editar</Button>}
              </div>
              <EasyReading key={`${sel.id}:${sel.version}:${sel.content}`} input={{ kind: "doc", id: sel.id, version: sel.version }} original={<div className="prose-vault"><ReactMarkdown>{sel.content}</ReactMarkdown></div>} />
            </>
          ) : <p className="text-muted-foreground">Elige un manual o crea uno nuevo.</p>}
        </article>
      </div>
    </div>
  );
}
