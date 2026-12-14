/** Pure colour maths for custom themes (OKLCH). */
export type Harmony = "calm" | "bold" | "balanced" | "soft";
export const HARMONIES: Harmony[] = ["calm", "bold", "balanced", "soft"];
export type CustomTheme = { id: string; name: string; hue: number; chroma: number; tone: number; harmony: Harmony; glass: number };

type Rgb = [number, number, number];

/** OKLCH → linear sRGB (unclamped). */
export function oklchToLinear(L: number, C: number, H: number): Rgb {
  const h = (H * Math.PI) / 180;
  const a = C * Math.cos(h), b = C * Math.sin(h);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const lum = (L: number, C: number, H: number) => {
  const [r, g, b] = oklchToLinear(L, C, H).map(clamp01) as Rgb;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export function contrastRatio(a: [number, number, number], b: [number, number, number]) {
  const x = lum(...a), y = lum(...b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

const gamma = (x: number) => (x <= 0.0031308 ? 12.92 * x : 1.055 * x ** (1 / 2.4) - 0.055);
const ungamma = (x: number) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4);
export function oklchToHex(L: number, C: number, H: number) {
  return "#" + oklchToLinear(L, C, H).map(v => Math.round(clamp01(gamma(clamp01(v))) * 255).toString(16).padStart(2, "0")).join("");
}
export function hexToOklch(hex: string): { L: number; C: number; H: number } | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1]!, 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => ungamma(v / 255)) as Rgb;
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const mm = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * mm - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * mm + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * mm - 0.808675766 * s;
  return { L, C: Math.sqrt(A * A + B * B), H: ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360 };
}

const wrap = (h: number) => ((h % 360) + 360) % 360;
const accentShift: Record<Harmony, number> = { calm: 35, bold: 180, balanced: 120, soft: 0 };
const ok = (L: number, C: number, H: number) => `oklch(${L.toFixed(3)} ${C.toFixed(3)} ${wrap(H).toFixed(1)})`;

export type Palette = { vars: Record<string, string> & { [k: string]: string }; adjusted: boolean };

/** Builds every app colour token from one chosen colour. tone: 0 = deepest, 1 = brightest background. */
export function buildPalette(t: Pick<CustomTheme, "hue" | "chroma" | "tone" | "harmony">, mode: "light" | "dark"): Palette {
  const H = wrap(t.hue), C = Math.min(0.3, Math.max(0, t.chroma)), tone = clamp01(t.tone);
  const dark = mode === "dark";
  const tint = Math.min(C, 0.2) * (t.harmony === "soft" ? 0.35 : 0.22);
  const bgL = dark ? 0.12 + 0.13 * tone : 0.92 + 0.07 * tone;
  const bg: [number, number, number] = [bgL, tint, H];
  const fgL = dark ? 0.97 : 0.2;
  const mutedFgL = dark ? 0.76 : 0.42;
  const step = dark ? 1 : -1;
  // primary: walk lightness until text on it reads (≥4.5) and it stands off the background (≥3).
  let pL = dark ? 0.76 : 0.55, adjusted = false;
  const pick = (L: number) => {
    const white: [number, number, number] = [0.99, 0, H], ink: [number, number, number] = [0.18, 0.04, H];
    const cw = contrastRatio([L, C, H], white), ci = contrastRatio([L, C, H], ink);
    return cw >= ci ? { fg: white, r: cw } : { fg: ink, r: ci };
  };
  let p = pick(pL);
  void step;
  // text on the button must read first: move away from the chosen text colour
  for (let i = 0; i < 60 && p.r < 4.5; i++) {
    pL = Math.min(0.97, Math.max(0.25, pL + (p.fg[0] > 0.5 ? -0.01 : 0.01)));
    p = pick(pL); adjusted = true;
  }
  const aH = H + accentShift[t.harmony];
  const card = ok(bgL + (dark ? 0.055 : 0.03), tint * 1.1, H);
  const sec = ok(bgL + (dark ? 0.11 : -0.04), tint * 1.2, H);
  const border = ok(bgL + (dark ? 0.15 : -0.09), tint * 1.2, H);
  return {
    adjusted,
    vars: {
      "--background": ok(...bg),
      "--foreground": ok(fgL, 0.01, H),
      "--card": dark ? card : ok(0.995, tint * 0.4, H),
      "--card-foreground": ok(fgL, 0.01, H),
      "--popover": dark ? card : ok(0.995, tint * 0.4, H),
      "--popover-foreground": ok(fgL, 0.01, H),
      "--primary": ok(pL, C, H),
      "--primary-foreground": ok(...p.fg),
      "--primary-glow": ok(Math.min(0.92, pL + (dark ? 0.1 : 0.16)), C * 0.9, t.harmony === "soft" ? H + 12 : aH),
      "--secondary": sec, "--accent": sec, "--muted": sec,
      "--secondary-foreground": ok(fgL, 0.01, H), "--accent-foreground": ok(fgL, 0.01, H),
      "--muted-foreground": ok(mutedFgL, 0.03, H),
      "--border": border, "--input": border,
      "--ring": ok(pL, C, H),
      "--elite": ok(dark ? 0.72 : 0.55, Math.max(0.12, C * 0.8), aH + (t.harmony === "bold" ? 30 : 0)),
      "--ambient-1": ok(pL, C, H),
      "--ambient-2": ok(pL, C * 0.9, aH),
    },
  };
}

/** A pleasing random starting colour. */
export function shuffleTheme(r = Math.random): Pick<CustomTheme, "hue" | "chroma" | "tone" | "harmony"> {
  return { hue: Math.round(r() * 360), chroma: 0.12 + r() * 0.1, tone: 0.3 + r() * 0.5, harmony: HARMONIES[Math.floor(r() * 4) % 4]! };
}
