export type PulseSource = { id: string; title: string; version: number; author: string; quote: string };
export type Pulse = {
  id: string; title: string; situation: string; area: string; origin: string;
  status: string; answer: string; contact: string; sources: PulseSource[];
  analyzed_at: string | null; resolved_at: string | null; created_at: string;
};

export const MAX_VISIBLE_PULSES = 3;

export function priorityPulses(pulses: Pulse[]) {
  return pulses.filter((p) => p.status === "pending" || p.status === "ready" || p.status === "gap")
    .slice(0, MAX_VISIBLE_PULSES);
}

export function pulseMetrics(pulses: Pulse[]) {
  return {
    resolved: pulses.filter((p) => p.status === "resolved").length,
    pending: pulses.filter((p) => ["pending", "ready", "gap"].includes(p.status)).length,
    demoResolved: pulses.filter((p) => p.status === "resolved" && p.origin === "demo").length,
  };
}

export function canResolvePulse(pulse: Pick<Pulse, "status" | "sources">) {
  return pulse.status === "ready" && pulse.sources.length > 0;
}

export function sourcesAreCurrent(sources: PulseSource[], docs: { id: string; version: number; content: string }[]) {
  return sources.length > 0 && sources.every((s) => {
    const doc = docs.find((d) => d.id === s.id);
    return doc?.version === s.version && s.quote.length > 0 && doc.content.includes(s.quote);
  });
}