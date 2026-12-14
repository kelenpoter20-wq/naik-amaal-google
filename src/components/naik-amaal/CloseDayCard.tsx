import { haptic } from "@/lib/naik-amaal/haptics";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Droplet, Info, Lock, Sparkles } from "lucide-react";
import { GuideSheet } from "./GuideSheet";
import { useStore, type MuhasabaEntry } from "@/lib/naik-amaal/store";
import { HOLD_MS, reflectionLines, type DaySummary } from "@/lib/naik-amaal/closing";

type Props = {
  date: string; summary: DaySummary; editable: boolean; sealed: boolean;
  reflection: string; setReflection: (v: string) => void; saveReflection: () => void;
  exempt: boolean; toggleExempt: () => void; onLog: () => void; onRequestEdit: () => void;
};

function HoldSegment({ done, disabled, onDone, tone, label, children }: { done: boolean; disabled: boolean; onDone: () => void; tone: string; label: string; children: ReactNode }) {
  const [p, setP] = useState(0);
  const start = useRef<number | null>(null);
  const raf = useRef(0);
  const stop = () => { start.current = null; cancelAnimationFrame(raf.current); setP(0); };
  const tick = () => {
    if (start.current == null) return;
    const v = Math.min(1, (performance.now() - start.current) / HOLD_MS);
    setP(v);
    if (v >= 1) { start.current = null; haptic("confirm"); onDone(); setP(0); return; }
    raf.current = requestAnimationFrame(tick);
  };
  const begin = () => { if (disabled || done) return; start.current = performance.now(); raf.current = requestAnimationFrame(tick); };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return (
    <button
      type="button" aria-label={label} aria-pressed={done} disabled={disabled && !done}
      onPointerDown={begin} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop}
      onKeyDown={(e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) { e.preventDefault(); begin(); } }}
      onKeyUp={stop} onContextMenu={(e) => e.preventDefault()}
      className={`close-seg relative flex min-h-16 flex-1 select-none touch-none flex-col items-center justify-center gap-0.5 overflow-hidden px-2 py-2 text-center transition-transform active:scale-[0.97] disabled:opacity-50 ${tone} ${done ? "is-done" : ""}`}
    >
      <span aria-hidden className="close-seg-fill" style={{ transform: `scaleX(${done ? 1 : p})` }} />
      <span className="relative flex flex-col items-center gap-0.5">{children}</span>
      {done ? <Check aria-hidden className="absolute right-1.5 top-1.5 size-3.5" /> : null}
    </button>
  );
}

export function CloseDayCard(props: Props) {
  const { date, summary, editable, sealed, reflection, setReflection, saveReflection, exempt, toggleExempt, onLog, onRequestEdit } = props;
  const { data, lang, update } = useStore();
  const ur = lang === "ur";
  const [guide, setGuide] = useState(false);
  const entry: MuhasabaEntry = data.muhasaba.find((m) => m.date === date) ?? { date };
  const lines = reflectionLines(summary, date);
  const patch = (p: Partial<MuhasabaEntry>, repentSins = false) =>
    update((s) => {
      const cur = s.muhasaba.find((m) => m.date === date) ?? { date };
      return {
        ...s,
        sins_avoided: repentSins ? s.sins_avoided.map((x) => (x.date === date ? { ...x, istighfar: true } : x)) : s.sins_avoided,
        muhasaba: s.muhasaba.filter((m) => m.date !== date).concat({ ...cur, ...p }),
      };
    });
  const done = { tauba: Boolean(entry.istighfar), kalimah: Boolean(entry.kalimah), isal: Boolean(entry.isal) };
  const count = Object.values(done).filter(Boolean).length;
  const locked = sealed && !editable;

  // Fresh day: logs the moment the third hold completes.
  const pending = useRef(false);
  useEffect(() => {
    if (pending.current && count === 3) { pending.current = false; onLog(); }
  }, [count, onLog]);
  const hold = (p: Partial<MuhasabaEntry>, repent = false) => { pending.current = !sealed; patch(p, repent); };

  return (
    <section className="surface close-card rounded-[1.75rem] border border-border p-4">
      <div className="flex items-start justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{ur ? "Din samettein" : "Close the day"}</p>
        <button type="button" aria-label={ur ? "Tafseel" : "Details"} onClick={() => setGuide(true)} className="-mt-1 rounded-full p-1 text-primary hover:bg-primary/10"><Info className="size-4" /></button>
      </div>
      <div className="mt-2 space-y-1.5">
        {lines.map((l, i) => (
          <p key={i} className={i === 0 ? "font-display text-[15px] font-semibold leading-snug text-foreground" : "text-[13px] leading-snug text-muted-foreground"}>
            {i === 0 ? "“" : ""}{ur ? l.ur : l.en}{i === 0 ? "”" : ""}
          </p>
        ))}
      </div>
      <textarea
        value={reflection} rows={1} disabled={!editable}
        onChange={(e) => setReflection(e.target.value)} onBlur={saveReflection}
        placeholder={ur ? "Apne liye ek line likhein… (zaroori nahi)" : "A line for yourself… (optional)"}
        className="mt-3 w-full resize-none rounded-2xl border border-border bg-secondary/40 px-4 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus:ring-2 focus:ring-ring focus:outline-none disabled:opacity-50"
      />

      <div className="mt-4 flex gap-1.5 overflow-hidden rounded-full p-1 close-bar">
        <HoldSegment done={done.tauba} disabled={locked} tone="seg-tauba" label={ur ? "Tauba — daba kar rakhein" : "Repent — press and hold"} onDone={() => hold({ istighfar: true }, true)}>
          <Droplet aria-hidden className="size-4" />
          <span className="text-[11px] font-bold leading-tight">{ur ? "Tauba karein" : "Repent now"}</span>
        </HoldSegment>
        <HoldSegment done={done.kalimah} disabled={locked} tone="seg-kalimah" label={ur ? "Kalimah — daba kar rakhein" : "Kalimah — press and hold"} onDone={() => hold({ kalimah: true })}>
          <span lang="ar" dir="rtl" className="quran-text text-[13px] font-bold leading-[1.35]">لَا إِلٰهَ إِلَّا اللّٰهُ<br />مُحَمَّدٌ رَّسُوْلُ اللّٰهِ</span>
        </HoldSegment>
        <HoldSegment done={done.isal} disabled={locked} tone="seg-isal" label={ur ? "Sawab sab ko — daba kar rakhein" : "Share reward — press and hold"} onDone={() => hold({ isal: true })}>
          <Sparkles aria-hidden className="size-4" />
          <span className="text-[11px] font-bold leading-tight">{ur ? "Sab ko sawab" : "Share reward"}</span>
        </HoldSegment>
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <button type="button" onClick={toggleExempt} disabled={!editable} aria-pressed={exempt}
          className={`rounded-full border px-3 py-1.5 font-semibold disabled:opacity-50 ${exempt ? "border-primary bg-primary/15 text-primary" : "border-border text-muted-foreground"}`}>
          {exempt ? (ur ? "Uzr ka din ✓" : "Exempt day ✓") : (ur ? "Uzr ka din?" : "Exempt day?")}
        </button>
        {locked ? (
          <button type="button" onClick={onRequestEdit} className="flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 font-semibold text-foreground"><Lock className="size-3.5" />{ur ? "Din mehfooz — tabdeel karein" : "Day logged — edit"}</button>
        ) : sealed ? (
          <button type="button" onClick={onLog} className="rounded-full bg-primary px-4 py-1.5 font-bold text-primary-foreground">{ur ? "Tabdeeli mehfooz" : "Save changes"}</button>
        ) : (
          <span className="text-muted-foreground">{count === 3 ? "" : ur ? `Teeno ko daba kar rakhein · ${count}/3` : `Press & hold all three · ${count}/3`}</span>
        )}
      </div>
      {guide ? <GuideSheet id="closing" onClose={() => setGuide(false)} /> : null}
    </section>
  );
}
