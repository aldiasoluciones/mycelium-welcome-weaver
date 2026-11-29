import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Network, Sparkles, House, Heart, Cable } from "lucide-react";
import mark from "@/assets/brand/mycelium-mark.svg.asset.json";
import lockup from "@/assets/brand/mycelium-lockup.svg.asset.json";

const items = [
  { to: "/", label: "Inicio", icon: House, sections: ["/pulsos"] },
  { to: "/asistente", label: "Myko", icon: Sparkles, sections: ["/perfil", "/ruta", "/simulador"] },
  { to: "/roles", label: "La Red", icon: Network, sections: [] },
  { to: "/vault", label: "El Vault", icon: BookOpen, sections: ["/bitacora", "/diario"] },
  { to: "/cuidado", label: "Cuidado", icon: Heart, sections: [] },
  { to: "/conectores", label: "Conectores", icon: Cable, sections: [] },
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

      <nav aria-label="Navegación principal" className="grid min-w-0 flex-1 grid-cols-3 items-center gap-1 sm:grid-cols-6 md:flex md:flex-col md:items-stretch md:gap-2">
        {items.map(({ to, label, icon: Icon, sections }) => {
          const selected = pathname === to || sections.some((section) => pathname.startsWith(section));
          return (
            <Link
              key={to}
              to={to}
              aria-current={selected ? "page" : undefined}
                className={`flex min-h-12 min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-lg px-1 py-2 text-xs transition-colors hover:bg-sidebar-accent hover:text-foreground md:flex-none md:flex-row md:justify-start md:gap-2 md:px-4 md:text-sm ${selected ? "bg-sidebar-accent text-foreground" : "text-muted-foreground"}`}
            >
              <Icon className="size-[18px] shrink-0" />
              <span className="text-center md:text-left">{label}</span>
            </Link>
          );
        })}
      </nav>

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
