import { haptic } from "@/lib/naik-amaal/haptics";
import { useEffect, useRef, useState } from "react";
import { Hand, Minus, Plus, RotateCcw, Undo2, X } from "lucide-react";
import { useDismiss } from "@/hooks/use-dismiss";
import { DUROOD_FAZILAT, DUROOD_MILESTONES, text } from "@/lib/naik-amaal/extra";
import { useStore } from "@/lib/naik-amaal/store";
import { useLang } from "@/lib/naik-amaal/i18n";
import { holdStep, tapsToUndo, undoWindowMs } from "@/lib/naik-amaal/tapPace";
import { ConfirmSheet } from "./ConfirmSheet";
import { ItemIcon } from "./ItemIcon";

/** Tap times live outside the component so they survive re-renders and remounts. */
const TAP_LOG = new Map<string, number[]>();

const buzz = (_ms = 12) => haptic("tick");

/** +/− button: tap = 1; hold 1s then repeats faster (1, 2, 5, 10). */
function HoldStepButton({ dir, disabled, onStep, onTap, label, big }: { dir: 1 | -1; disabled?: boolean; onStep: (n: number) => void; onTap: () => void; label: string; big?: boolean }) {
  const t0 = useRef(0);
  const timer = useRef<number | null>(null);
  const repeated = useRef(false);
  const stop = () => { if (timer.current) window.clearInterval(timer.current); timer.current = null; };
  useEffect(() => stop, []);
  const start = () => {
    if (disabled) return;
    t0.current = performance.now(); repeated.current = false;
    stop();
    timer.current = window.setInterval(() => {
      const step = holdStep(performance.now() - t0.current);
      if (step) { repeated.current = true; onStep(step * dir); buzz(6); }
    }, 160);
  };
  const end = (fire: boolean) => { stop(); if (fire && !repeated.current && !disabled) onTap(); };
  return <button type="button" aria-label={label} disabled={disabled}
    onPointerDown={start} onPointerUp={() => end(true)} onPointerLeave={() => end(false)} onPointerCancel={() => end(false)}
    onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onTap(); } }}
    onContextMenu={e => e.preventDefault()}
    className={`inline-flex select-none touch-none items-center justify-center rounded-xl font-bold transition-transform active:scale-95 disabled:opacity-40 ${dir > 0 ? "bg-primary text-primary-foreground" : "border border-border bg-card text-foreground"} ${big ? "h-16 flex-1 text-2xl" : "size-11"}`}>
    {dir > 0 ? <Plus className={big ? "size-7" : "size-5"} /> : <Minus className={big ? "size-7" : "size-5"} />}
  </button>;
}

export function DuroodCounter({ date, disabled }: { date: string; disabled?: boolean }) {
  const { data, update } = useStore();
  const lang = useLang();
  const ur = lang === "ur";
  const count = (data.adaab_logs ?? []).find((x) => x.date === date && x.id === "durood")?.count ?? 0;
  const target = data.settings.duroodTarget ?? 100;
  if (!TAP_LOG.has(date)) TAP_LOG.set(date, []);
  const taps = { get current() { return TAP_LOG.get(date)!; }, set current(v: number[]) { TAP_LOG.set(date, v); } };
  const [custom, setCustom] = useState("");
  const [tasbeeh, setTasbeeh] = useState(false);
  useDismiss(() => setTasbeeh(false), tasbeeh);
  const [milestone, setMilestone] = useState<number | null>(null);
  const [fIdx, setFIdx] = useState(0);
  const [note, setNote] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetBackup, setResetBackup] = useState<number | null>(null);
  const countRef = useRef(count);
  countRef.current = count;

  const setCount = (next: number) =>
    update((s) => {
      const logs = s.adaab_logs ?? [];
      const cur = logs.find((x) => x.date === date && x.id === "durood");
      const value = Math.max(0, next);
      const adaab_logs = cur
        ? logs.map((x) => (x === cur ? { ...x, count: value, done: value > 0 } : x))
        : logs.concat({ date, id: "durood", done: value > 0, count: value });
      return { ...s, adaab_logs };
    });

  const change = (n: number) => {
    if (disabled || !n) return;
    const before = countRef.current;
    const next = Math.max(0, before + n);
    const hit = DUROOD_MILESTONES.filter((m) => before < m && next >= m).pop();
    if (hit) { setMilestone(hit); setFIdx((i) => (i + 1) % DUROOD_FAZILAT.length); }
    countRef.current = next;
    setCount(next);
  };
  /** A single counted tap: remembered so Undo can learn the user's pace. */
  const tap = () => { if (disabled) return; taps.current.push(Date.now()); buzz(); change(1); };
  const minus = () => { taps.current.pop(); change(-1); };
  const undo = () => {
    const n = tapsToUndo(taps.current);
    if (!n) return;
    taps.current.splice(-n, n);
    change(-n);
    setNote(n > 1 ? (ur ? `${n} ghalti ke taps hata diye` : `Removed ${n} accidental taps`) : (ur ? "Aakhri tap hataya" : "Removed last tap"));
  };
  const setTarget = (t: number) => update((s) => ({ ...s, settings: { ...s.settings, duroodTarget: t } }));

  useEffect(() => {
    if (!tasbeeh) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === " " || e.key === "Enter") { e.preventDefault(); tap(); }
      if (e.key === "ArrowDown") { e.preventDefault(); minus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  useEffect(() => { if (!milestone) return; const t = setTimeout(() => setMilestone(null), 3500); return () => clearTimeout(t); }, [milestone]);
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 2500); return () => clearTimeout(t); }, [note]);
  useEffect(() => { if (resetBackup === null) return; const t = setTimeout(() => setResetBackup(null), 10000); return () => clearTimeout(t); }, [resetBackup]);

  const pct = Math.min(100, (count / Math.max(1, target)) * 100);
  const n = count.toLocaleString();
  const f = DUROOD_FAZILAT[fIdx]!;
  const win = (undoWindowMs(taps.current) / 1000).toFixed(1);

  return (
    <div className="mb-3 rounded-xl border border-border bg-secondary/40 p-3">
      <div className="flex items-center gap-3">
        <ItemIcon name="heart" />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Durood-e-Pak</p>
          <p className="text-xs text-muted-foreground">{ur ? "Hadaf" : "Target"}: {target.toLocaleString()}</p>
        </div>
        <HoldStepButton dir={-1} label="Decrease Durood" disabled={disabled || count === 0} onTap={minus} onStep={change} />
        <span className="min-w-14 text-center font-display text-2xl font-extrabold text-foreground">{n}</span>
        <HoldStepButton dir={1} label="Add Durood" {...(disabled ? { disabled } : {})} onTap={tap} onStep={change} />
      </div>
      <p className="mt-1 text-right text-[10px] text-muted-foreground">{ur ? "Daba kar rakhein = tez" : "Hold to count faster"}</p>
      <div className="mt-2 h-2 overflow-hidden rounded-full bg-background/60"><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${pct}%`, backgroundImage: "var(--gradient-score)" }} /></div>
      <div className="mt-3 flex flex-wrap items-center gap-1.5">
        <form className="flex items-center gap-1" onSubmit={(e) => { e.preventDefault(); change(parseInt(custom, 10) || 0); setCustom(""); }}>
          <input inputMode="numeric" value={custom} onChange={(e) => setCustom(e.target.value.replace(/\D/g, "").slice(0, 5))} placeholder={ur ? "Apna" : "Custom"} aria-label="Custom amount" className="w-20 rounded-xl border border-border bg-background px-2 py-1.5 text-xs text-foreground" />
          <button type="submit" disabled={disabled || !custom} className="rounded-xl bg-primary/15 px-2.5 py-1.5 text-xs font-bold text-primary disabled:opacity-50">+ {ur ? "Jorein" : "Add"}</button>
        </form>
        <button type="button" aria-label="Undo" title={`${ur ? "Undo window" : "Undo window"} ${win}s`} onClick={undo} disabled={disabled || !taps.current.length} className="icon-button"><Undo2 className="size-4" /></button>
        <button type="button" aria-label="Reset" onClick={() => setConfirmReset(true)} disabled={disabled || count === 0} className="icon-button"><RotateCcw className="size-4" /></button>
        <button type="button" disabled={disabled} onClick={() => setTasbeeh(true)} className="ml-auto inline-flex items-center gap-1 rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-50"><Hand className="size-3.5" />Tasbeeh</button>
      </div>
      {note ? <p className="mt-2 text-[11px] font-semibold text-primary">{note}</p> : null}
      {resetBackup !== null ? <button type="button" onClick={() => { setCount(resetBackup); setResetBackup(null); }} className="mt-2 w-full rounded-xl bg-warning/15 py-1.5 text-xs font-bold text-warning">{ur ? `Reset wapas (${resetBackup})` : `Undo reset (${resetBackup})`}</button> : null}
      <div className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span>{ur ? "Hadaf:" : "Target:"}</span>
        {[10, 100, 313, 1000].map((v) => <button key={v} type="button" onClick={() => setTarget(v)} className={`rounded px-1.5 py-0.5 font-bold ${target === v ? "bg-primary text-primary-foreground" : "bg-background/60"}`}>{v}</button>)}
        <button type="button" onClick={() => { const v = parseInt(prompt(ur ? "Apna hadaf" : "Your target") || "", 10); if (v > 0) setTarget(v); }} className="rounded bg-background/60 px-1.5 py-0.5 font-bold">…</button>
      </div>
      {count > 0 ? (
        <p className="mt-3 rounded-xl bg-primary/10 p-2 text-xs leading-relaxed text-foreground">
          {ur
            ? <>Aaj {n} Durood — hadees ke waade ke mutabiq, Allah ki rehmat se, insha'Allah: <b>{(count * 10).toLocaleString()}</b> rehmatein, <b>{(count * 10).toLocaleString()}</b> gunah maaf, <b>{(count * 10).toLocaleString()}</b> darajaat buland.</>
            : <>Today {n} Durood — by the promise in the hadith, through Allah's mercy, insha'Allah: <b>{(count * 10).toLocaleString()}</b> blessings, <b>{(count * 10).toLocaleString()}</b> sins removed, <b>{(count * 10).toLocaleString()}</b> ranks raised.</>}
          <span className="block text-[10px] text-muted-foreground">Sunan an-Nasa'i 1297 (Sahih)</span>
        </p>
      ) : null}
      {milestone ? (
        <div className="mt-2 animate-in fade-in zoom-in-95 rounded-xl border border-warning/40 bg-warning/10 p-2 text-xs text-foreground">
          <b className="text-warning">MashaAllah — {milestone}!</b> {text(f.text, lang)} <span className="text-muted-foreground">({f.source}, {f.grade})</span>
        </div>
      ) : null}
      {confirmReset ? <ConfirmSheet title={ur ? "Aaj ka count 0 karein?" : "Reset today's count to 0?"} description={ur ? `${n} Durood hat jayenge. 10 second tak wapas la sakte hain.` : `${n} Durood will be cleared. You can undo for 10 seconds.`} tone="destructive" confirmLabel={ur ? "Reset" : "Reset"} onConfirm={() => { setResetBackup(count); taps.current = []; setCount(0); setConfirmReset(false); }} onClose={() => setConfirmReset(false)} /> : null}
      {tasbeeh ? (
        <div className="fixed inset-0 z-50 flex flex-col bg-background">
          <div className="flex items-center justify-between p-4">
            <span className="text-sm font-bold text-muted-foreground">Durood-e-Pak · {ur ? "Hadaf" : "Target"} {target}</span>
            <button type="button" aria-label="Close" onClick={() => setTasbeeh(false)} className="icon-button"><X className="size-4" /></button>
          </div>
          <button type="button" onClick={tap} className="flex flex-1 select-none flex-col items-center justify-center gap-3 active:bg-primary/5">
            <span className="font-display text-8xl font-extrabold text-primary">{n}</span>
            <span className="text-sm text-muted-foreground">{ur ? "Kahin bhi tap karein = +1" : "Tap anywhere = +1"}</span>
            <span className="h-2 w-48 overflow-hidden rounded-full bg-secondary"><span className="block h-full bg-primary" style={{ width: `${pct}%` }} /></span>
            {note ? <span className="text-xs font-semibold text-primary">{note}</span> : null}
          </button>
          <div className="flex gap-2 p-4">
            <HoldStepButton big dir={-1} label="Decrease" disabled={count === 0} onTap={minus} onStep={change} />
            <button type="button" onClick={undo} className="flex-1 rounded-xl bg-secondary py-3 text-sm font-bold text-foreground">{ur ? "Wapas" : "Undo"}</button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
