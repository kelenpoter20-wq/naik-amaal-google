/** Gentle haptics: off by default, one place for every vibration in the app. */
export type HapticKind = "tick" | "confirm" | "warn";

/** Patterns stay short and crisp — nothing over 30 ms per pulse. */
export function hapticPattern(kind: HapticKind): number | number[] {
  if (kind === "tick") return 6;
  if (kind === "confirm") return 15;
  return [12, 60, 12];
}

let enabled = false;
let last = 0;
export function setHapticsEnabled(on: boolean) { enabled = on; }
export function hapticsEnabled() { return enabled; }

/** Should a haptic fire now? Pure so it can be tested. Ticks closer than 35 ms merge. */
export function shouldBuzz(on: boolean, kind: HapticKind, now: number, prev: number): boolean {
  if (!on) return false;
  return kind !== "tick" || now - prev >= 35;
}

export function haptic(kind: HapticKind = "tick") {
  if (typeof navigator === "undefined") return;
  const now = Date.now();
  if (!shouldBuzz(enabled, kind, now, last)) return;
  last = now;
  navigator.vibrate?.(hapticPattern(kind));
}
