import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

export type OrbState = "idle" | "listening" | "thinking" | "speaking";

export function Orb({ state, size = 220, onClick }: { state: OrbState; size?: number; onClick?: () => void }) {
  const active = state !== "idle";
  const color = state === "listening" ? "var(--amber)" : state === "thinking" ? "var(--moss)" : "var(--spore)";
  return (
    <Button variant="ghost"
      type="button"
      onClick={onClick}
      aria-label={state === "listening" ? "Detener escucha" : "Hablar con Myko"}
      className="relative grid shrink-0 place-items-center rounded-full p-0 hover:bg-transparent outline-hidden focus-visible:ring-3 focus-visible:ring-ring"
      style={{ width: size, height: size }}
    >
      {active &&
        [0, 0.6, 1.2].map((d) => (
          <span key={d} className="absolute inset-0 rounded-full border animate-pulse-ring" style={{ borderColor: color, animationDelay: `${d}s` }} />
        ))}
      <span
        className={cn("sensory-orb-glow absolute inset-[8%] rounded-full animate-drift", state === "thinking" && "[animation-duration:4s]")}
        style={{
          background: `conic-gradient(from 0deg, ${color}, var(--moss), var(--amber), ${color})`,
          filter: "blur(18px)",
          opacity: active ? 0.85 : 0.45,
        }}
      />
      <span
        className={cn("sensory-orb-core absolute inset-[16%] rounded-full animate-breathe", state === "speaking" && "[animation-duration:0.7s]", state === "listening" && "[animation-duration:1.2s]")}
        style={{
          background: `radial-gradient(circle at 35% 30%, var(--foreground), ${color} 35%, var(--moss) 70%, var(--background) 100%)`,
          boxShadow: `0 0 60px -4px ${color}`,
        }}
      />
      <svg className="absolute inset-[16%] opacity-40 animate-drift [animation-duration:18s]" viewBox="0 0 100 100" aria-hidden="true">
        {[...Array(9)].map((_, i) => (
          <path key={i} d={`M50 50 Q ${50 + 30 * Math.cos(i)} ${50 + 30 * Math.sin(i * 1.7)} ${50 + 46 * Math.cos(i * 0.7)} ${50 + 46 * Math.sin(i * 0.7)}`} stroke="var(--foreground)" strokeWidth="0.6" fill="none" />
        ))}
      </svg>
    </Button>
  );
}
