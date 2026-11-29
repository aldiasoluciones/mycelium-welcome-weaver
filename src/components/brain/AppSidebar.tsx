import { Link } from "@tanstack/react-router";
import { LayoutDashboard, UserRound, Sparkles, Users, Map, BookOpen, Swords, History, Radio } from "lucide-react";

const items = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/pulsos", label: "Pulsos del Bosque", icon: Radio },
  { to: "/perfil", label: "Mi Perfil", icon: UserRound },
  { to: "/asistente", label: "Asistente Vivaz", icon: Sparkles },
  { to: "/roles", label: "Directorio de Roles", icon: Users },
  { to: "/ruta", label: "Hoja de Ruta", icon: Map },
  { to: "/vault", label: "Vault de Manuales", icon: BookOpen },
  { to: "/simulador", label: "Simulador de Rol", icon: Swords },
  { to: "/bitacora", label: "Bitácora de Memoria", icon: History },
] as const;

export function AppSidebar() {
  return (
    <aside className="sticky top-0 z-20 flex shrink-0 flex-row gap-1 overflow-x-auto border-b border-sidebar-border bg-sidebar p-2 md:h-screen md:w-64 md:flex-col md:border-r md:border-b-0 md:p-4">
      <div className="hidden px-2 pb-6 md:block">
        <div className="flex items-center gap-2">
          <span className="size-3 rounded-full bg-spore shadow-[var(--glow-spore)]" />
          <span className="font-display text-xl">Mycelium</span>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">Segundo cerebro · Onboarding</p>
      </div>
      {items.map(({ to, label, icon: Icon }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: to === "/" }}
          className="flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-foreground"
        >
          <Icon className="size-4" />
          <span className="whitespace-nowrap">{label}</span>
        </Link>
      ))}
      <div className="mt-auto hidden rounded-xl glass p-3 text-xs text-muted-foreground md:block">
        <span className="text-spore">Myko</span> · Maitake · Celia · Truffle · Spore
        <p className="mt-1">La red que conecta el bosque.</p>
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
