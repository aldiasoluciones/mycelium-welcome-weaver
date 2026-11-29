import type { PulseSource } from "./pulses";

type EvidenceDoc = { id: string; title: string; version: number; author: string; content: string };

export function vaultEvidence(docs: EvidenceDoc[]) {
  return docs.flatMap((d) => d.content.split("\n").map((line, index) => ({
    key: `${d.id}:${index}`, id: d.id, title: d.title, version: d.version, author: d.author, quote: line.trim(),
  })).filter((s) => s.quote.length > 15 && !s.quote.startsWith("#") && !/linkedin|instagram/i.test(s.quote)));
}

export function selectEvidence(keys: string[], evidence: ReturnType<typeof vaultEvidence>): PulseSource[] {
  const sources: PulseSource[] = [];
  for (const key of new Set(keys)) {
    const found = evidence.find((s) => s.key === key);
    if (!found) return [];
    const { key: _key, ...source } = found;
    sources.push(source);
  }
  return sources;
}