// Start the first sentence sooner, while the rest of the neural audio is prepared.
// Keep punctuation intact and use at most two requests per answer.
export function speechChunks(text: string): string[] {
  const clean = text.trim().slice(0, 1500);
  if (!clean) return [];
  const first = clean.match(/^.{35,240}?[.!?](?:[»”"])?(?=\s|$)/s)?.[0];
  if (!first || first.length === clean.length) return [clean];
  return [first, clean.slice(first.length).trim()].filter(Boolean);
}