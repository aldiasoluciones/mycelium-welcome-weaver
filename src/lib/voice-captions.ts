import type { CaptionMode } from "@/lib/sensory";

export function captionsVisible(mode: CaptionMode | undefined, audioAllowed: boolean, active: boolean) {
  if (mode === "off") return false;
  return mode === "always" || !audioAllowed || active;
}

// Browser synthesis supplies character boundaries; neural audio supplies real chunk boundaries.
export function sentenceAtBoundary(text: string, charIndex: number): string {
  const sentences = [...text.matchAll(/[^.!?]+[.!?]+[»”"]?|[^.!?]+$/g)];
  return sentences.find((match) => charIndex < (match.index ?? 0) + match[0].length)?.[0].trim() ?? text.trim();
}