/** Offline reading evidence is a heuristic, never a claim of comprehension. */
export type Anchor = { item: string; fraction: number };
export type ReadingState = {
  anchors: Record<string, Anchor>;
  threads: Record<string, string>;
  disabled: Record<string, boolean>;
  read: Record<string, boolean>;
  tafseer: Record<string, boolean>;
};
export const emptyReading = (): ReadingState => ({ anchors: {}, threads: {}, disabled: {}, read: {}, tafseer: {} });
export const readingKey = (profile: string) => `naik-amaal:reading:v1:${profile}`;
// 45 characters/sec is intentionally generous to lifelong fluent Urdu readers.
export const dwellNeeded = (characters: number) => Math.max(1.5, characters / 45);
export const activeSeconds = (elapsed: number, foreground: boolean, settled: boolean) => foreground && settled ? Math.min(1, Math.max(0, elapsed)) : 0;
export type Evidence = { item: string; fraction: number; complete: boolean };
export function saveEvidence(state: ReadingState, tab: string, scope: string, evidence: Evidence, consecutive: boolean): ReadingState {
  const next = { ...state, read: evidence.complete ? { ...state.read, [evidence.item]: true } : state.read };
  if (state.disabled[scope]) return next;
  const thread = state.threads[tab];
  // One-off reading in a different leaf cannot steal the established thread.
  if (thread && thread !== scope && !consecutive) return next;
  const anchor = state.anchors[scope];
  if (thread === scope && anchor && anchor.item !== evidence.item && !consecutive) return next;
  return { ...next, anchors: { ...state.anchors, [scope]: { item: evidence.item, fraction: Math.max(0, Math.min(1, evidence.fraction)) } }, threads: { ...state.threads, [tab]: scope } };
}
export function resetScope(state: ReadingState, scope: string, disable = false): ReadingState {
  const anchors = { ...state.anchors }; delete anchors[scope];
  const threads = Object.fromEntries(Object.entries(state.threads).filter(([, s]) => s !== scope));
  return { ...state, anchors, threads, disabled: { ...state.disabled, [scope]: disable } };
}
export function consecutivePassages(order: string[], previous: string | null, current: string): boolean {
  const index = previous === null ? -1 : order.indexOf(previous);
  return index >= 0 && order[index + 1] === current;
}
export function passageComplete(expected: number, chunks: { characters: number; seconds: number }[]): boolean {
  return chunks.length > 0 && chunks.reduce((sum, c) => sum + c.characters, 0) >= expected && chunks.every(c => c.seconds >= dwellNeeded(c.characters));
}
/** One stretch of screen time is spent once, top to bottom — never copied to every visible chunk. */
export function spendCredit(chunks: { characters: number; seconds: number }[], dt: number): number[] {
  let left = Math.max(0, dt);
  return chunks.map(c => {
    const need = Math.max(0, dwellNeeded(c.characters) - c.seconds);
    const used = Math.min(need, left); left -= used;
    return c.seconds + used;
  });
}
