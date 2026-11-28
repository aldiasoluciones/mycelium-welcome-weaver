import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { toast } from "sonner";
import { Plus, Pencil, LayoutGrid, Network } from "lucide-react";
import { brainQuery, type Brain } from "@/lib/brain-query";
import { saveRole } from "@/lib/brain.functions";
import { seo } from "@/lib/seo";
import { PageHeader } from "@/components/brain/AppSidebar";
import { MetaFields } from "@/components/brain/MetaFields";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const Route = createFileRoute("/roles")({
  head: () => seo("Directorio de Roles", "Quién es quién en Mycelium y cómo colaborar con cada rol."),
  loader: ({ context }) => context.queryClient.ensureQueryData(brainQuery),
  component: Roles,
});

type Role = Brain["roles"][number];

function Roles() {
  const { data } = useSuspenseQuery(brainQuery);
  const [view, setView] = useState<"cards" | "net">("net");
  const [open, setOpen] = useState<Role | null>(null);
  const [edit, setEdit] = useState<Role | "new" | null>(null);

  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader kicker="La red" title="Directorio de Roles">Cada nodo es una persona o rol. Toca uno para ver qué hace y cómo colaborar.</PageHeader>
      <div className="mb-6 flex flex-wrap gap-2">
        <Button variant={view === "net" ? "default" : "outline"} size="sm" onClick={() => setView("net")}><Network /> Red</Button>
        <Button variant={view === "cards" ? "default" : "outline"} size="sm" onClick={() => setView("cards")}><LayoutGrid /> Tarjetas</Button>
        <Button variant="outline" size="sm" className="ml-auto" onClick={() => setEdit("new")}><Plus /> Nuevo rol</Button>
      </div>

      {view === "net" ? <NetworkView roles={data.roles} onPick={setOpen} /> : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {data.roles.map((r) => (
            <button key={r.id} type="button" onClick={() => setOpen(r)} className="rounded-2xl glass p-5 text-left transition-transform hover:-translate-y-1">
              <p className="text-xs uppercase tracking-wider text-spore">{r.area}{r.agent ? ` · ${r.agent}` : ""}</p>
              <p className="mt-2 font-display text-2xl">{r.name}</p>
              <p className="text-sm text-amber">{r.title}</p>
              <p className="mt-3 line-clamp-3 text-sm text-muted-foreground">{r.summary}</p>
            </button>
          ))}
        </div>
      )}

      <Dialog open={!!open} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          {open && (
            <>
              <DialogHeader>
                <p className="text-xs uppercase tracking-wider text-spore">{open.area}{open.agent ? ` · agente ${open.agent}` : ""}</p>
                <DialogTitle className="font-display text-3xl">{open.name}</DialogTitle>
                <p className="text-amber">{open.title}</p>
              </DialogHeader>
              <p className="text-muted-foreground">{open.summary}</p>
              {([["Responsabilidades", open.responsibilities], ["Entregables", open.deliverables], ["Herramientas", open.tools]] as const).map(([t, list]) => (
                <div key={t}><p className="text-sm font-medium">{t}</p><ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground">{list.map((x) => <li key={x}>{x}</li>)}</ul></div>
              ))}
              <div><p className="text-sm font-medium">Cómo colaborar</p><p className="text-sm text-muted-foreground">{open.collaborate}</p></div>
              <p className="text-sm"><span className="font-medium">Contacto:</span> <span className="text-spore">{open.contact}</span></p>
              <Button variant="outline" onClick={() => { setEdit(open); setOpen(null); }}><Pencil /> Editar rol</Button>
            </>
          )}
        </DialogContent>
      </Dialog>
      {edit && <RoleEditor role={edit === "new" ? null : edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

function NetworkView({ roles, onPick }: { roles: Role[]; onPick: (r: Role) => void }) {
  const W = 800, H = 520, cx = W / 2, cy = H / 2;
  const nodes = roles.map((r, i) => {
    const a = (i / Math.max(roles.length, 1)) * Math.PI * 2 - Math.PI / 2;
    const rad = i % 2 ? 200 : 170;
    return { r, x: cx + Math.cos(a) * rad * 1.45, y: cy + Math.sin(a) * rad };
  });
  return (
    <div className="overflow-hidden rounded-3xl glass">
      <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Red de roles">
        {nodes.map((n, i) => nodes.slice(i + 1).map((m, j) => (
          <path key={`${i}-${j}`} d={`M${n.x} ${n.y} Q ${cx} ${cy} ${m.x} ${m.y}`} stroke="var(--moss)" strokeOpacity="0.18" fill="none" />
        )))}
        {nodes.map((n) => <line key={n.r.id} x1={cx} y1={cy} x2={n.x} y2={n.y} stroke="var(--spore)" strokeOpacity="0.35" strokeDasharray="3 5" />)}
        <circle cx={cx} cy={cy} r="34" fill="var(--spore)" opacity="0.15" className="animate-breathe" style={{ transformOrigin: `${cx}px ${cy}px` }} />
        <text x={cx} y={cy + 5} textAnchor="middle" fill="var(--foreground)" className="font-display" fontSize="16">Myko</text>
        {nodes.map((n) => (
          <g key={n.r.id} role="button" tabIndex={0} aria-label={n.r.name} className="cursor-pointer" onClick={() => onPick(n.r)} onKeyDown={(e) => e.key === "Enter" && onPick(n.r)}>
            <circle cx={n.x} cy={n.y} r="10" fill={n.r.area === "Dirección" || n.r.area === "Marca y Producto" ? "var(--amber)" : "var(--spore)"} style={{ filter: "drop-shadow(0 0 8px var(--spore))" }} />
            <text x={n.x} y={n.y + 28} textAnchor="middle" fill="var(--foreground)" fontSize="14">{n.r.name}</text>
            <text x={n.x} y={n.y + 45} textAnchor="middle" fill="var(--muted-foreground)" fontSize="11">{n.r.title}</text>
          </g>
        ))}
      </svg>
    </div>
  );
}

const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);

function RoleEditor({ role, onClose }: { role: Role | null; onClose: () => void }) {
  const qc = useQueryClient();
  const save = useServerFn(saveRole);
  const [f, setF] = useState({
    name: role?.name ?? "", title: role?.title ?? "", area: role?.area ?? "", agent: role?.agent ?? "",
    summary: role?.summary ?? "", responsibilities: role?.responsibilities.join("\n") ?? "", deliverables: role?.deliverables.join("\n") ?? "",
    tools: role?.tools.join("\n") ?? "", collaborate: role?.collaborate ?? "", contact: role?.contact ?? "",
  });
  const [author, setAuthor] = useState("");
  const [reason, setReason] = useState("");
  const m = useMutation({
    mutationFn: save,
    onSuccess: async () => { await qc.invalidateQueries({ queryKey: ["brain"] }); toast.success("Rol guardado. Myko ya lo sabe."); onClose(); },
    onError: () => toast.error("No se pudo guardar el rol."),
  });
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF({ ...f, [k]: e.target.value });
  const fields: [keyof typeof f, string, boolean][] = [
    ["name", "Nombre", false], ["title", "Cargo", false], ["area", "Área", false], ["agent", "Agente micelial", false],
    ["summary", "Qué hace", true], ["responsibilities", "Responsabilidades (una por línea)", true], ["deliverables", "Entregables (uno por línea)", true],
    ["tools", "Herramientas (una por línea)", true], ["collaborate", "Cómo colaborar", true], ["contact", "Contacto", false],
  ];
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
        <DialogHeader><DialogTitle className="font-display text-2xl">{role ? "Editar rol" : "Nuevo rol"}</DialogTitle></DialogHeader>
        <div className="grid gap-3 sm:grid-cols-2">
          {fields.map(([k, label, long]) => (
            <div key={k} className={long ? "sm:col-span-2" : ""}>
              <Label htmlFor={`role-${k}`}>{label}</Label>
              {long ? <Textarea id={`role-${k}`} value={f[k]} onChange={set(k)} className="mt-1" rows={3} /> : <Input id={`role-${k}`} value={f[k]} onChange={set(k)} className="mt-1" />}
            </div>
          ))}
        </div>
        <MetaFields author={author} reason={reason} onAuthor={setAuthor} onReason={setReason} />
        <Button
          disabled={!f.name || !f.title || !author || !reason || m.isPending}
          onClick={() => m.mutate({ data: { ...(role ? { id: role.id } : {}), ...f, responsibilities: lines(f.responsibilities), deliverables: lines(f.deliverables), tools: lines(f.tools), author, reason } })}
        >{m.isPending ? "Guardando…" : "Guardar y enseñar a Myko"}</Button>
      </DialogContent>
    </Dialog>
  );
}
