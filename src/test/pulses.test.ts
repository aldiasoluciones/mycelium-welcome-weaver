import { describe, expect, it } from "vitest";
import { canResolvePulse, priorityPulses, pulseMetrics, sourcesAreCurrent, type Pulse } from "@/lib/pulses";

const source = { id: "doc", title: "Regla", version: 2, author: "Referente", quote: "Solo con aprobación." };
const pulse = (id: string, status = "ready", origin = "demo"): Pulse => ({
  id, title: "Situación", situation: "Duda", area: "Ventas", origin, status, answer: "Respuesta",
  contact: "", sources: [source], analyzed_at: null, resolved_at: null, created_at: "2026-11-28",
});

describe("Pulsos del Bosque", () => {
  it("presents only three actionable signals", () => {
    expect(priorityPulses([pulse("0", "resolved"), ...["1", "2", "3", "4"].map((id) => pulse(id))]).map((p) => p.id)).toEqual(["1", "2", "3"]);
  });
  it("does not allow undocumented signals to be resolved", () => {
    expect(canResolvePulse({ status: "gap", sources: [] })).toBe(false);
    expect(canResolvePulse({ status: "ready", sources: [] })).toBe(false);
    expect(canResolvePulse({ status: "ready", sources: [source] })).toBe(true);
  });
  it("rejects stale versions and fabricated quotations", () => {
    expect(sourcesAreCurrent([source], [{ id: "doc", version: 2, content: source.quote }])).toBe(true);
    expect(sourcesAreCurrent([source], [{ id: "doc", version: 3, content: source.quote }])).toBe(false);
    expect(sourcesAreCurrent([source], [{ id: "doc", version: 2, content: "Otra regla" }])).toBe(false);
  });
  it("counts resolutions without inventing saved time or real-world interruptions", () => {
    expect(pulseMetrics([pulse("1", "resolved"), pulse("2", "resolved", "manual"), pulse("3", "gap")])).toEqual({ resolved: 2, pending: 1, demoResolved: 1 });
  });
});