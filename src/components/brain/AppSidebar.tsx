import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Network, Sparkles, Radar, Heart, Cable, MoreHorizontal, Map, Swords } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PRIMARY_NAVIGATION } from "@/lib/navigation";
import mark from "@/assets/brand/mycelium-mark.svg.asset.json";
import lockup from "@/assets/brand/mycelium-lockup.svg.asset.json";

const icons = { "/asistente": Sparkles, "/pulsos": Radar, "/vault": BookOpen };
const secondaryItems = [
  { to: "/roles", label: "El equipo", icon: Network },
  { to: "/ruta", label: "Mi ruta", icon: Map },
  { to: "/simulador", label: "Practicar", icon: Swords },
  { to: "/cuidado", label: "Cuidado personal", icon: Heart },
  { to: "/conectores", label: "Conectores", icon: Cable },
] as const;

export function AppSidebar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <aside className="sticky top-0 z-20 flex shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar p-2 md:h-screen md:w-56 md:flex-col md:items-stretch md:border-r md:border-b-0 md:p-5">
      <Link
        to="/"
        aria-label="Mycelium: inicio y Pulsos del Bosque"
        className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-2 md:mb-8 md:px-1"
      >
        <img src={mark.url} alt="" width={32} height={32} className="size-8 shrink-0 md:hidden" />
        <img src={lockup.url} alt="Mycelium AI" width={180} height={47} className="hidden h-auto w-full max-w-45 md:block" />
      </Link>

      <nav aria-label="Navegación principal" className="grid min-w-0 flex-1 grid-cols-3 items-center gap-1 md:flex md:flex-col md:items-stretch md:gap-2">
        {PRIMARY_NAVIGATION.map(({ to, label, sections }, index) => {
          const Icon = icons[to];
          const selected = pathname === to || sections.some((section) => pathname.startsWith(section));
          return (
            <Link
              key={to}
              to={to}
              aria-current={selected ? "page" : undefined}
              aria-keyshortcuts={`Alt+${index + 1}`}
                className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs transition-colors hover:bg-sidebar-accent hover:text-foreground md:flex-none md:flex-row md:justify-start md:gap-2 md:px-4 md:text-sm ${selected ? "bg-sidebar-accent text-foreground" : "text-muted-foreground"}`}
            >
              <Icon className="size-[18px] shrink-0" />
              <span className="text-center md:text-left">{label}</span>
            </Link>
          );
        })}
      </nav>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label="Más espacios" title="Más espacios" className="shrink-0 md:mb-4 md:self-start"><MoreHorizontal /></Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {secondaryItems.map(({ to, label, icon: Icon }) => <DropdownMenuItem key={to} asChild><Link to={to} className="min-h-12"><Icon />{label}</Link></DropdownMenuItem>)}
        </DropdownMenuContent>
      </DropdownMenu>

      <div className="mt-auto hidden border-t border-sidebar-border pt-5 text-xs text-muted-foreground md:block">
        <p className="text-primary">Memoria activa</p>
        <p className="mt-1 leading-relaxed">Al Día · Powered by ALJ</p>
      </div>
    </aside>
  );
}

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 animate-rise">
      <p className="font-mono text-xs uppercase text-primary">{kicker}</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">{title}</h1>
      {children && <div className="mt-3 max-w-2xl text-muted-foreground">{children}</div>}
    </header>
  );
}
