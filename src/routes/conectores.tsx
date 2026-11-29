import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { BookOpen, Cable, Factory, MessageSquare, Radio, ArrowRight, ShieldCheck, ExternalLink } from "lucide-react";
import { PageHeader } from "@/components/brain/AppSidebar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CONNECTION_SOURCES, type ConnectionSource } from "@/lib/connections";
import { seo } from "@/lib/seo";

export const Route = createFileRoute("/conectores")({
  head: () => seo("Conectores · Al Día", "Fuentes documentales, comunicación de cuadrilla, gestión de mantenimiento y sensores de Al Día con estados de conexión transparentes."),
  component: ConnectionsPage,
});

const groups = [
  { name: "Documentos", icon: BookOpen },
  { name: "Comunicación", icon: MessageSquare },
  { name: "Mantenimiento", icon: Factory },
  { name: "Sensores", icon: Radio },
] as const;

function ConnectionsPage() {
  const [selected, setSelected] = useState<ConnectionSource | null>(null);
  const [filter, setFilter] = useState("Todas");
  return <div className="mx-auto max-w-6xl">
    <PageHeader kicker="AL DÍA / FUENTES DE LA RED" title="Conexiones con propósito"><p>Documentos, novedades y activos de una misma empresa.</p></PageHeader>
    <section className="mb-6 border-y py-5" aria-labelledby="aldia-source"><h2 id="aldia-source" className="font-display text-2xl">Al Día · Fuente pública verificada</h2><p className="mt-2 max-w-2xl text-sm text-muted-foreground">El manual público describe reportes QR, asignación, evidencia, visto bueno e informes. El acceso al personal y a Tecnicapp requiere sus propias credenciales; no hay conexión a órdenes ni sensores desde esta plataforma.</p><div className="mt-4 flex flex-wrap gap-2"><Button variant="outline" asChild><a href="https://www.aldiasoluciones.com/manual-operativo" target="_blank" rel="noopener noreferrer">Manual operativo <ExternalLink /></a></Button><Button variant="ghost" asChild><a href="https://www.aldiasoluciones.com/auth" target="_blank" rel="noopener noreferrer">Ingreso del personal <ExternalLink /></a></Button><Button variant="ghost" asChild><a href="https://tecnicapp.aldiasoluciones.com/landing" target="_blank" rel="noopener noreferrer">Tecnicapp <ExternalLink /></a></Button></div><p className="mt-3 text-xs text-muted-foreground">Consulta pública verificada el 29 de noviembre de 2026 · No importada al Vault</p></section>
    <div className="flex flex-wrap items-center justify-between gap-4 border-y py-5"><div className="flex items-center gap-3"><Cable className="size-6 text-amber" /><div><p className="font-medium">Sin fuentes externas activadas</p><p className="mt-1 text-xs text-muted-foreground">Última lectura: — · Registros importados: 0</p></div></div><p className="max-w-md text-sm text-muted-foreground">El Vault actual sigue disponible. No hay sincronización ni monitoreo externo en marcha.</p></div>
    <div className="my-6 flex flex-wrap gap-2" aria-label="Filtrar fuentes">{["Todas", ...groups.map((g) => g.name)].map((group) => <Button key={group} variant={filter === group ? "secondary" : "ghost"} aria-pressed={filter === group} onClick={() => setFilter(group)}>{group}</Button>)}</div>
    {groups.filter((g) => filter === "Todas" || g.name === filter).map(({ name, icon: Icon }) => <section key={name} className="border-b pb-8 pt-3" aria-label={name}><h2 className="mb-4 flex items-center gap-3 font-display text-2xl"><Icon className="size-5 text-spore" />{name}</h2><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{CONNECTION_SOURCES.filter((source) => source.group === name).map((source) => <article key={source.id} className="flex min-w-0 flex-col rounded-lg border bg-card p-5"><p className="text-xs text-amber">{source.native ? "Pendiente de autorización" : "Pendiente de configuración"}</p><h3 className="mt-3 text-lg font-medium">{source.name}</h3><p className="mb-5 mt-2 flex-1 text-sm text-muted-foreground">{source.purpose}</p><Button variant="outline" onClick={() => setSelected(source)} aria-label={`Ver requisitos de ${source.name}`} className="w-full justify-between">Ver requisitos<ArrowRight /></Button></article>)}</div></section>)}
    <div className="flex items-start gap-3 py-6 text-sm text-muted-foreground"><ShieldCheck className="mt-0.5 size-5 shrink-0 text-spore" /><p>Solo fuentes autorizadas de Al Día. Los documentos deben revisarse antes de llegar al Vault. No se enviarán mensajes, órdenes, compras ni instrucciones a equipos automáticamente. Los datos de Cuidado Personal quedan fuera de estas conexiones.</p></div>
    <Dialog open={selected !== null} onOpenChange={(open) => { if (!open) setSelected(null); }}><DialogContent className="max-h-[85dvh] w-[calc(100%-2rem)] overflow-y-auto"><DialogHeader><DialogTitle>{selected?.name}</DialogTitle><DialogDescription>{selected?.purpose}</DialogDescription></DialogHeader><p className="border-l-2 border-amber pl-3 text-sm">{selected?.native ? "Autorización pendiente. Esta fuente todavía no está conectada." : "Configuración pendiente. Esta fuente todavía no está conectada."}</p><p className="text-sm leading-relaxed">{selected?.requirements}</p><p className="text-xs text-muted-foreground">{selected?.native ? "La autorización se realiza desde las conexiones del proyecto, con la cuenta empresarial. No introduzcas contraseñas ni claves aquí." : "El responsable del sistema debe proporcionar la dirección del servicio y habilitar el acceso seguro. No introduzcas claves en campos de texto ni notas."}</p><Button variant="outline" onClick={() => setSelected(null)}>Entendido</Button></DialogContent></Dialog>
  </div>;
}