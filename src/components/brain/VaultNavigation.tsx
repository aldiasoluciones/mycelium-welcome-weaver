import { Link } from "@tanstack/react-router";
import { BookOpen, History, NotebookPen } from "lucide-react";

export function VaultNavigation({ active, openGaps = 0 }: { active: "manuals" | "memory" | "journal"; openGaps?: number }) {
  const itemClass = (selected: boolean) =>
    `flex items-center gap-2 border-b-2 px-1 pb-3 text-sm transition-colors ${
      selected ? "border-spore text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
    }`;

  return (
    <nav aria-label="Secciones del Vault" className="mb-6 flex flex-wrap gap-x-5 gap-y-3 border-b border-border">
      {active === "manuals" ? (
        <span aria-current="page" className={itemClass(true)}><BookOpen className="size-4" /> Manuales</span>
      ) : (
        <Link to="/vault" className={itemClass(false)}><BookOpen className="size-4" /> Manuales</Link>
      )}
      {active === "journal" ? (
        <span aria-current="page" className={itemClass(true)}><NotebookPen className="size-4" /> Diario</span>
      ) : (
        <Link to="/diario" className={itemClass(false)}><NotebookPen className="size-4" /> Diario</Link>
      )}
      {active === "memory" ? (
        <span aria-current="page" className={itemClass(true)}>
          <History className="size-4" /> Bitácora
          {openGaps > 0 && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-amber">{openGaps} vacíos</span>}
        </span>
      ) : (
        <Link to="/bitacora" className={itemClass(false)}>
          <History className="size-4" /> Bitácora
          {openGaps > 0 && <span className="rounded-full bg-secondary px-2 py-0.5 text-xs text-amber">{openGaps} vacíos</span>}
        </Link>
      )}
    </nav>
  );
}
