import { Link, useRouterState } from "@tanstack/react-router";
import { BookOpen, Network, Sparkles } from "lucide-react";

const items = [
  { to: "/asistente", label: "Myko", icon: Sparkles, sections: ["/perfil", "/ruta", "/simulador"] },
  { to: "/roles", label: "La Red", icon: Network, sections: [] },
  { to: "/vault", label: "El Vault", icon: BookOpen, sections: ["/bitacora"] },
] as const;

export function AppSidebar() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <aside className="sticky top-0 z-20 flex shrink-0 items-center gap-2 border-b border-sidebar-border bg-sidebar p-3 md:h-screen md:w-56 md:flex-col md:items-stretch md:border-r md:border-b-0 md:p-5">
      <Link
        to="/"
        aria-label="Mycelium: inicio y Pulsos del Bosque"
        className="flex shrink-0 items-center gap-2 rounded-lg px-2 py-2 md:mb-8 md:px-1"
      >
        <span className="size-3 shrink-0 rounded-full bg-spore shadow-[var(--glow-spore)]" />
        <span className="hidden font-display text-xl sm:inline">Mycelium</span>
      </Link>

      <nav aria-label="Navegación principal" className="flex min-w-0 flex-1 items-center gap-1 md:flex-col md:items-stretch md:gap-2">
        {items.map(({ to, label, icon: Icon, sections }) => {
          const selected = pathname === to || sections.some((section) => pathname.startsWith(section));
          return (
            <Link
              key={to}
              to={to}
              aria-current={selected ? "page" : undefined}
              className={`flex min-w-0 flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1 py-2.5 text-sm transition-colors hover:bg-sidebar-accent hover:text-foreground sm:flex-row sm:gap-2 sm:px-3 md:flex-none md:justify-start md:px-4 ${selected ? "bg-sidebar-accent text-foreground" : "text-muted-foreground"}`}
            >
              <Icon className="size-[18px] shrink-0" />
              <span className="text-center md:text-left">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto hidden border-t border-sidebar-border pt-5 text-xs text-muted-foreground md:block">
        <p className="text-spore">Memoria activa</p>
        <p className="mt-1 leading-relaxed">Tres destinos. Toda la red conectada.</p>
      </div>
    </aside>
  );
}

export function PageHeader({ kicker, title, children }: { kicker: string; title: string; children?: React.ReactNode }) {
  return (
    <header className="mb-8 animate-rise">
      <p className="text-xs uppercase tracking-[0.2em] text-spore">{kicker}</p>
      <h1 className="mt-2 font-display text-4xl md:text-5xl">{title}</h1>
      {children && <div className="mt-3 max-w-2xl text-muted-foreground">{children}</div>}
    </header>
  );
}
