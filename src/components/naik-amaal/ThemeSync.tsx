import { useEffect, useState } from "react";
import { useRouterState } from "@tanstack/react-router";
import { useStore } from "@/lib/naik-amaal/store";
import { isDaytime, nowIn, readCache } from "@/lib/naik-amaal/prayerTimes";
import { pickFont } from "@/lib/naik-amaal/fonts";
import { haptic, setHapticsEnabled } from "@/lib/naik-amaal/haptics";
import { buildPalette, type CustomTheme } from "@/lib/naik-amaal/palette";

const applied = new Set<string>();

/** Applies a custom palette (or clears it) on <html>. Also used for live preview. */
export function applyCustomTheme(theme: Pick<CustomTheme, "hue" | "chroma" | "tone" | "harmony"> | null, glass: number) {
  const root = document.documentElement;
  applied.forEach(k => root.style.removeProperty(k));
  applied.clear();
  if (theme) {
    const { vars } = buildPalette(theme, root.dataset["mode"] === "light" ? "light" : "dark");
    for (const [k, v] of Object.entries(vars)) { root.style.setProperty(k, v); applied.add(k); }
  }
  root.style.setProperty("--glass", String(Math.min(1, Math.max(0, glass))));
}

export function ThemeSync() {
  const { data } = useStore();
  const s = data.settings;
  const mode = s.mode ?? "auto";
  const [m, setM] = useState<string>("dark");
  useEffect(() => {
    document.documentElement.dataset["theme"] = s.selectedTheme ?? "forest";
  }, [s.selectedTheme]);
  useEffect(() => {
    const apply = () => {
      const c = readCache(), ok = c && c.date !== "invalid" && c.timings?.Fajr ? c : null;
      const light = mode === "light" || (mode === "auto" && isDaytime(ok, nowIn(ok?.loc.tz).mins));
      document.documentElement.dataset["mode"] = light ? "light" : "dark";
      setM(light ? "light" : "dark");
    };
    apply();
    const t = window.setInterval(apply, 60_000);
    window.addEventListener("prayer-times", apply);
    return () => { window.clearInterval(t); window.removeEventListener("prayer-times", apply); };
  }, [mode]);
  useEffect(() => {
    const r = document.documentElement.style;
    const ur = pickFont("ur", s.fonts?.ur);
    r.setProperty("--font-ur", ur.family);
    r.setProperty("--font-ur-lh", String(ur.lineHeight ?? 2));
    r.setProperty("--font-ar", pickFont("ar", s.fonts?.ar).family);
    r.setProperty("--font-en", pickFont("en", s.fonts?.en).family);
  }, [s.fonts?.ur, s.fonts?.ar, s.fonts?.en]);
  useEffect(() => {
    setHapticsEnabled(s.haptics === true);
    document.documentElement.dataset["motion"] = s.motion ?? "auto";
  }, [s.haptics, s.motion]);
  useEffect(() => {
    // One tick for any real tap on a control; holds/confirms call haptic() themselves.
    const onTap = (e: PointerEvent) => {
      const el = (e.target as Element | null)?.closest?.('button:not(:disabled),a[href],summary,[role="switch"],[role="tab"],input[type="checkbox"],input[type="radio"]');
      if (el && !el.closest("[data-no-tick]")) haptic("tick");
    };
    document.addEventListener("pointerdown", onTap, { passive: true });
    return () => document.removeEventListener("pointerdown", onTap);
  }, []);
  const path = useRouterState({ select: r => r.location.pathname });
  const custom = s.customThemes?.find(c => c.id === s.activeCustomTheme) ?? null;
  useEffect(() => {
    applyCustomTheme(custom, custom ? custom.glass : (s.glass ?? 0.6));
  }, [custom?.id, custom?.hue, custom?.chroma, custom?.tone, custom?.harmony, custom?.glass, s.glass, m, path]);
  return null;
}
