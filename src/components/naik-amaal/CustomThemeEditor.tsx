import { useEffect, useRef, useState } from "react";
import { Check, Pencil, Shuffle, Trash2, Undo2 } from "lucide-react";
import { buildPalette, HARMONIES, hexToOklch, oklchToHex, shuffleTheme, type CustomTheme, type Harmony } from "@/lib/naik-amaal/palette";
import type { AppSettings } from "@/lib/naik-amaal/store";
import { applyCustomTheme } from "./ThemeSync";

type Draft = Pick<CustomTheme, "hue" | "chroma" | "tone" | "harmony" | "glass">;
const MAX_C = 0.3;
const HLABEL: Record<Harmony, { en: string; ur: string; hint: string }> = {
  calm: { en: "Calm", ur: "Sukoon", hint: "neighbour colours" },
  bold: { en: "Bold", ur: "Tez", hint: "opposite colour" },
  balanced: { en: "Balanced", ur: "Mutawazin", hint: "three-way" },
  soft: { en: "Soft", ur: "Narm", hint: "one colour" },
};

export function CustomThemeEditor({ settings, lang, save }: { settings: AppSettings; lang: string; save: (fn: (s: AppSettings) => AppSettings) => void }) {
  const ur = lang === "ur";
  const active = settings.customThemes?.find(c => c.id === settings.activeCustomTheme);
  const [d, setD] = useState<Draft>(active ?? { hue: 160, chroma: 0.17, tone: 0.45, harmony: "calm", glass: settings.glass ?? 0.6 });
  const [open, setOpen] = useState(false);
  const [hex, setHex] = useState("");
  const [del, setDel] = useState<string | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const mode = typeof document !== "undefined" && document.documentElement.dataset["mode"] === "light" ? "light" : "dark";
  const pal = buildPalette(d, mode);
  const swatchHex = oklchToHex(0.7, d.chroma, d.hue);

  useEffect(() => setHex(swatchHex), [swatchHex]);
  // live preview while editing; restore saved look on close
  useEffect(() => {
    if (open) applyCustomTheme(d, d.glass);
  }, [open, d]);
  const latest = useRef(settings);
  latest.current = settings;
  const restore = () => {
    const s = latest.current;
    const a = s.customThemes?.find(c => c.id === s.activeCustomTheme);
    applyCustomTheme(a ?? null, a ? a.glass : (s.glass ?? 0.6));
  };
  useEffect(() => () => restore(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const pickAt = (e: React.PointerEvent) => {
    const r = area.current!.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (e.clientX - r.left) / r.width));
    const y = Math.min(1, Math.max(0, (e.clientY - r.top) / r.height));
    setD(v => ({ ...v, hue: Math.round(x * 360), chroma: +((1 - y) * MAX_C).toFixed(3) }));
  };
  const fromHex = (v: string) => {
    setHex(v);
    const o = hexToOklch(v);
    if (o) setD(x => ({ ...x, hue: Math.round(o.H), chroma: +Math.min(MAX_C, o.C).toFixed(3) }));
  };
  const saveNew = () => {
    const id = active?.id ?? `c${Date.now().toString(36)}`;
    save(s => {
      const list = s.customThemes ?? [];
      const exists = list.some(c => c.id === id);
      const item: CustomTheme = { id, name: exists ? list.find(c => c.id === id)!.name : `${ur ? "Mera rang" : "My theme"} ${list.length + 1}`, ...d };
      const next = exists ? list.map(c => (c.id === id ? item : c)) : [...list, item].slice(-6);
      return { ...s, customThemes: next, activeCustomTheme: id };
    });
    setOpen(false);
  };

  const list = settings.customThemes ?? [];
  return (
    <div className="mt-4 space-y-3">
      {list.length ? (
        <div className="grid grid-cols-3 gap-2">
          {list.map(c => {
            const sel = c.id === settings.activeCustomTheme;
            return (
              <div key={c.id} className="relative">
                <button type="button" onClick={() => { save(s => ({ ...s, activeCustomTheme: c.id })); setD(c); }}
                  className={`theme-swatch theme-custom-swatch w-full ${sel ? "ring-2 ring-ring" : ""}`}
                  style={{ ["--sw-a" as string]: oklchToHex(0.6, c.chroma, c.hue), ["--sw-b" as string]: oklchToHex(0.3, c.chroma * 0.5, c.hue + (c.harmony === "bold" ? 180 : c.harmony === "balanced" ? 120 : c.harmony === "calm" ? 35 : 0)) }}>
                  {sel ? <Check className="size-4" /> : null}<span className="normal-case">{c.name}</span>
                </button>
                <div className="absolute right-1 top-1 flex gap-1">
                  <button type="button" aria-label="Rename" className="rounded-xl bg-background/70 p-1" onClick={() => { const n = window.prompt(ur ? "Naam" : "Name", c.name); if (n?.trim()) save(s => ({ ...s, customThemes: (s.customThemes ?? []).map(x => x.id === c.id ? { ...x, name: n.trim().slice(0, 20) } : x) })); }}><Pencil className="size-3" /></button>
                  <button type="button" aria-label="Delete" className="rounded-xl bg-background/70 p-1" onClick={() => setDel(c.id)}><Trash2 className="size-3" /></button>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}
      {del ? (
        <div className="surface flex items-center justify-between gap-2 p-3 text-sm">
          <span>{ur ? "Ye rang delete karein?" : "Delete this theme?"}</span>
          <div className="flex gap-2">
            <button type="button" className="rounded-2xl border border-border px-3 py-1.5" onClick={() => setDel(null)}>{ur ? "Nahin" : "Cancel"}</button>
            <button type="button" className="rounded-2xl bg-destructive px-3 py-1.5 font-bold text-destructive-foreground" onClick={() => { save(s => ({ ...s, customThemes: (s.customThemes ?? []).filter(x => x.id !== del), activeCustomTheme: s.activeCustomTheme === del ? undefined : s.activeCustomTheme })); setDel(null); }}>{ur ? "Delete" : "Delete"}</button>
          </div>
        </div>
      ) : null}
      {settings.activeCustomTheme ? (
        <button type="button" className="text-xs font-bold text-primary" onClick={() => save(s => ({ ...s, activeCustomTheme: undefined }))}>{ur ? "← Wapis pehle wale rang par" : "← Back to built-in theme"}</button>
      ) : null}

      {!open ? (
        <button type="button" onClick={() => setOpen(true)} className="w-full rounded-xl px-4 py-3 text-sm font-extrabold text-primary-foreground shadow-[var(--shadow-glow)]" style={{ backgroundImage: "var(--gradient-score)" }}>
          {ur ? "✦ Apna rang banayein" : "✦ Create your theme"}
        </button>
      ) : (
        <div className="surface space-y-4 p-4">
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-bold text-muted-foreground"><span>{ur ? "Rang chunein" : "Pick a colour"}</span><span>{ur ? "ungli phirayein" : "drag anywhere"}</span></div>
            <div ref={area} role="slider" aria-label="Colour" aria-valuenow={d.hue} tabIndex={0}
              onPointerDown={e => { (e.target as HTMLElement).setPointerCapture(e.pointerId); pickAt(e); }}
              onPointerMove={e => { if (e.buttons) pickAt(e); }}
              className="relative h-40 touch-none rounded-2xl"
              style={{ background: "linear-gradient(to bottom, transparent, oklch(0.7 0 0)), linear-gradient(to right, oklch(0.7 0.3 0), oklch(0.7 0.3 60), oklch(0.7 0.3 120), oklch(0.7 0.3 180), oklch(0.7 0.3 240), oklch(0.7 0.3 300), oklch(0.7 0.3 360))" }}>
              <span className="pointer-events-none absolute size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border-[3px] border-background shadow-lg"
                style={{ left: `${(d.hue / 360) * 100}%`, top: `${(1 - d.chroma / MAX_C) * 100}%`, background: swatchHex }} />
            </div>
            <div className="mt-2 flex items-center gap-2">
              <span className="size-8 rounded-2xl border border-border" style={{ background: swatchHex }} />
              <input value={hex} onChange={e => fromHex(e.target.value)} maxLength={7} aria-label="Hex colour" className="w-28 rounded-2xl border border-input bg-background px-2 py-1.5 font-mono text-sm" />
              <button type="button" onClick={() => setD(v => ({ ...v, ...shuffleTheme() }))} className="ml-auto inline-flex items-center gap-1 rounded-2xl border border-border px-3 py-1.5 text-xs font-bold"><Shuffle className="size-3.5" />{ur ? "Koi bhi" : "Shuffle"}</button>
            </div>
          </div>

          <label className="block text-xs font-bold text-muted-foreground">{ur ? "Gehra ↔ Roshan" : "Deep ↔ Bright"}
            <input type="range" min={0} max={1} step={0.01} value={d.tone} onChange={e => setD(v => ({ ...v, tone: +e.target.value }))} className="mt-1 w-full accent-[var(--primary)]" />
          </label>
          <label className="block text-xs font-bold text-muted-foreground">{ur ? "Sheeshe jaisa asar" : "Liquid glass"}
            <input type="range" min={0} max={1} step={0.01} value={d.glass} onChange={e => setD(v => ({ ...v, glass: +e.target.value }))} className="mt-1 w-full accent-[var(--primary)]" />
          </label>

          <div>
            <p className="mb-1 text-xs font-bold text-muted-foreground">{ur ? "Rangon ka mel" : "Colour harmony"}</p>
            <div className="grid grid-cols-4 gap-1.5">
              {HARMONIES.map(h => (
                <button key={h} type="button" onClick={() => setD(v => ({ ...v, harmony: h }))}
                  className={`rounded-2xl border px-1 py-2 text-[11px] font-bold ${d.harmony === h ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>
                  {ur ? HLABEL[h].ur : HLABEL[h].en}<span className="block text-[9px] font-medium opacity-75">{HLABEL[h].hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-1.5">
            {["--primary", "--primary-glow", "--elite", "--card", "--background"].map(k => <span key={k} className="h-6 flex-1 rounded-xl border border-border" style={{ background: pal.vars[k] }} />)}
          </div>
          {pal.adjusted ? <p className="text-[11px] text-muted-foreground">{ur ? "Parhne mein aasani ke liye rang thora badla gaya." : "Adjusted slightly so text stays easy to read."}</p> : null}

          <div className="flex gap-2">
            <button type="button" onClick={() => { setOpen(false); restore(); }} className="inline-flex items-center gap-1 rounded-xl border border-border px-4 py-2.5 text-sm font-bold"><Undo2 className="size-4" />{ur ? "Wapas" : "Cancel"}</button>
            <button type="button" onClick={saveNew} className="flex-1 rounded-xl bg-primary px-4 py-2.5 text-sm font-extrabold text-primary-foreground">{active ? (ur ? "Mehfooz karein" : "Save changes") : (ur ? "Ye rang lagayein" : "Save & apply")}</button>
          </div>
          {active ? <button type="button" onClick={() => setD(v => ({ ...v }))} className="hidden" /> : null}
        </div>
      )}
      <p className="text-[11px] text-muted-foreground">{ur ? "Har profile ka apna rang. Din/raat mein khud badalta hai." : "Each profile keeps its own theme. It adapts to day and night automatically."}</p>
    </div>
  );
}
