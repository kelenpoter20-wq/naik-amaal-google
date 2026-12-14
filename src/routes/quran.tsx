import { haptic } from "@/lib/naik-amaal/haptics";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode, type PointerEvent as RPE } from "react";
import { useDismiss } from "@/hooks/use-dismiss";
import { ArrowLeft, BookOpen, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Minus, Plus, RotateCcw, X } from "lucide-react";
import { addRepeat, keepDaysOf, repeatCount, setKeepDays, setRepeat, stepScroll } from "@/lib/naik-amaal/rukuRepeat";
import { QuranStudy } from "@/components/naik-amaal/QuranStudy";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { useStore } from "@/lib/naik-amaal/store";
import { useLang } from "@/lib/naik-amaal/i18n";
import { getTodayStr } from "@/lib/naik-amaal/domain";
import { completeRuku, loadQuranText, readingsOn, rukuInfo, rukusInPara, setBookmark, TOTAL_RUKUS } from "@/lib/naik-amaal/quran";

const title = "Daily Ruku — Naik Amaal Quran Reader";
const description = "Read the Quran one Ruku a day in Indo-Pak script, with your exact Ruku progress saved per person.";

export const Route = createFileRoute("/quran")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: QuranPage,
});

const BISMILLAH = "بِسۡمِ اللّٰهِ الرَّحۡمٰنِ الرَّحِيۡمِ";
const toArabicDigits = (n: number) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩".charAt(Number(d)));

function QuranPage() {
  const { data, ready, update } = useStore();
  const ur = useLang() === "ur";
  const date = getTodayStr();
  const [text, setText] = useState<string[][] | null>(null);
  const [error, setError] = useState(false);
  const size = data.quran.textSize ?? 30;
  const setSize = (f: (n: number) => number) => update((s) => ({ ...s, quran: { ...s.quran, textSize: f(s.quran.textSize ?? 30) } }));
  const [picker, setPicker] = useState(false);
  const [editCount, setEditCount] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const headRef = useRef<HTMLDivElement>(null);
  const toHead = () => {
    const el = headRef.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - 12), behavior: smooth ? "smooth" : "auto" });
  };
  const jump = (r: number) => update((s) => ({ ...s, quran: setBookmark(s.quran, r) }));
  const info = rukuInfo(data.quran.nextRuku);
  const readToday = readingsOn(data.quran, date);
  const reps = repeatCount(data.quran, info.ruku, now);
  const doRepeat = () => { const t = Date.now(); setNow(t); update((s) => ({ ...s, quran: addRepeat(s.quran, info.ruku, t) })); toHead(); };

  useEffect(() => {
    loadQuranText().then(setText).catch(() => setError(true));
  }, []);
  useEffect(() => {
    toHead();
  }, [info.ruku]);

  const ayahs = text ? (text[info.surah - 1] ?? []).slice(info.startAyah - 1, info.endAyah) : [];
  const showBismillah = info.startAyah === 1 && info.surah !== 1 && info.surah !== 9;

  return (
    <AppShell title={ur ? "Tilawat" : "Tilawat"} subtitle={`Ruku ${info.ruku} / ${TOTAL_RUKUS}`}>
      <div className="flex items-center justify-between">
        <Link to="/" className="inline-flex items-center gap-1 text-xs font-bold text-muted-foreground"><ArrowLeft className="size-4" />{ur ? "Wapas" : "Back"}</Link>
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setPicker(true)} className="inline-flex items-center gap-1 rounded-2xl bg-primary/15 px-3 py-2 text-xs font-bold text-primary"><BookOpen className="size-4" />Para {info.para}</button>
          <button type="button" aria-label="Previous Ruku" disabled={info.ruku <= 1} className="icon-button" onClick={() => jump(info.ruku - 1)}><ChevronLeft className="size-4" /></button>
          <button type="button" aria-label="Next Ruku" disabled={info.ruku >= TOTAL_RUKUS} className="icon-button" onClick={() => jump(info.ruku + 1)}><ChevronRight className="size-4" /></button>
          <button type="button" aria-label="Smaller text" className="icon-button" onClick={() => setSize((s) => Math.max(20, s - 4))}><Minus className="size-4" /></button>
          <button type="button" aria-label="Larger text" className="icon-button" onClick={() => setSize((s) => Math.min(56, s + 4))}><Plus className="size-4" /></button>
        </div>
      </div>

      <div ref={headRef} className="rounded-2xl border border-border bg-card p-4 text-center">
        <p className="font-display text-lg font-bold text-foreground">{info.surahName} <span className="quran-text text-xl">{info.surahArabic}</span>{data.quran.repeatOn && reps > 0 ? <span className="ml-2 rounded-full bg-primary/15 px-2 py-0.5 align-middle text-xs font-extrabold text-primary">×{reps}</span> : null}</p>
        <p className="text-xs text-muted-foreground">
          Para {info.para} · {ur ? "Surah ka Ruku" : "Surah Ruku"} {info.rukuInSurah} · {ur ? "Ayaat" : "Ayahs"} {info.startAyah}–{info.endAyah}
          {data.quran.khatams > 0 ? ` · Khatam ×${data.quran.khatams}` : ""}
        </p>
        {readToday.length ? <p className="mt-1 text-xs font-bold text-primary">{ur ? "Aaj parhe" : "Read today"}: Ruku {readToday.join(", ")}</p> : null}
      </div>

      <div className="rounded-2xl border border-border bg-card px-4 py-6" dir="rtl" lang="ar">
        {error ? <p className="text-center text-sm text-destructive" dir="ltr">{ur ? "Quran load nahin hua. Dobara koshish karein." : "Couldn't load the Quran text. Please try again."}</p> : null}
        {!text && !error ? <p className="text-center text-sm text-muted-foreground" dir="ltr">{ur ? "Load ho raha hai…" : "Loading…"}</p> : null}
        {text ? (
          <>
            {showBismillah ? <p className="quran-text mb-6 text-center text-foreground" style={{ fontSize: size }}>{BISMILLAH}</p> : null}
            <p className="quran-text text-justify text-foreground" style={{ fontSize: size, lineHeight: 2.3 }}>
              {ayahs.map((a, i) => (
                <span key={i}>{a.replace(/\u200f/g, "")} <span className="ayah-mark">﴿{toArabicDigits(info.startAyah + i)}﴾</span>{" "}</span>
              ))}
            </p>
          </>
        ) : null}
      </div>

      {ready && text ? (
        <div className="relative flex items-stretch gap-2">
          {data.quran.repeatOn ? <div className="relative w-1/4 shrink-0">
            <HoldButton ms={400} round label={<RotateCcw className="mx-auto size-6" />} hint={ur ? "Dobara" : "Repeat"} onDone={doRepeat} ariaLabel={ur ? "Ruku dobara parhein — daba kar rakhein" : "Repeat this Ruku — press and hold"} />
            {reps > 0 ? (
              <button type="button" aria-label={ur ? "Ginti theek karein" : "Edit repeat count"} onClick={() => { setNow(Date.now()); setEditCount(true); }} className="absolute -top-2 -right-1 min-w-7 rounded-full border-2 border-card bg-accent px-1.5 py-0.5 text-xs font-extrabold text-accent-foreground shadow">×{reps}</button>
            ) : null}
          </div> : null}
          <div className="flex-1">
            <HoldButton
              label={ur ? `Ruku ${info.ruku} mukammal — agla Ruku` : `Ruku ${info.ruku} done — next Ruku`}
              hint={ur ? "Daba kar rakhein" : "Press and hold to confirm"}
              onDone={() => update((s) => ({ ...s, quran: completeRuku(s.quran, date) }))}
            />
          </div>
          {editCount ? (
            <RepeatPopover ur={ur} count={reps} keepDays={keepDaysOf(data.quran)} onClose={() => setEditCount(false)}
              onCount={(c) => { const t = Date.now(); setNow(t); update((s) => ({ ...s, quran: setRepeat(s.quran, info.ruku, c, t) })); }}
              onKeep={(d) => update((s) => ({ ...s, quran: setKeepDays(s.quran, d) }))} />
          ) : null}
        </div>
      ) : null}
      <p className="text-center text-[11px] text-muted-foreground">
        {ur ? "Arabi matn: Quran Complex, Indo-Pak Nastaleeq. Tarjuma: Kanz-ul-Iman / Kanz-ul-Irfan, Tafseer: Sirat-ul-Jinan." : "Arabic text: King Fahd Quran Complex, Indo-Pak Nastaleeq edition. Translation: Kanz-ul-Iman / Kanz-ul-Irfan. Tafseer: Sirat-ul-Jinan."}
      </p>
      <QuranStudy surah={info.surah} startAyah={info.startAyah} endAyah={info.endAyah} ur={ur} />

      {text && data.quran.scrollOn ? <ScrollPill ur={ur} pos={data.quran.pillPos} onMove={(p) => update((s) => ({ ...s, quran: { ...s.quran, pillPos: p } }))} /> : null}
      {picker ? <ParaPicker current={info.para} currentRuku={info.ruku} ur={ur} onClose={() => setPicker(false)} onPick={(r) => { jump(r); setPicker(false); }} /> : null}
    </AppShell>
  );
}

function ParaPicker({ current, currentRuku, ur, onClose, onPick }: { current: number; currentRuku: number; ur: boolean; onClose: () => void; onPick: (ruku: number) => void }) {
  const [para, setPara] = useState(current);
  const rukus = rukusInPara(para);
  useDismiss(onClose);
  return (
    <div className="fixed inset-0 z-50 flex items-end bg-background/70 backdrop-blur-sm sm:items-center sm:justify-center" onClick={onClose}>
      <div className="max-h-[85vh] w-full overflow-y-auto rounded-t-2xl border border-border bg-card solid-read p-4 sm:max-w-md sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-foreground">{ur ? "Para chunein" : "Choose Para"}</h2>
          <button type="button" aria-label="Close" className="icon-button" onClick={onClose}><X className="size-4" /></button>
        </div>
        <div className="grid grid-cols-6 gap-1.5">
          {Array.from({ length: 30 }, (_, i) => i + 1).map((p) => (
            <button key={p} type="button" onClick={() => setPara(p)} className={`rounded-2xl py-2 text-sm font-bold ${p === para ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{p}</button>
          ))}
        </div>
        <p className="mt-4 mb-2 text-xs font-semibold text-muted-foreground">{ur ? `Para ${para} ke Ruku — jahan aap hain wahan tap karein` : `Rukus in Para ${para} — tap where you are`}</p>
        <div className="grid grid-cols-5 gap-1.5">
          {rukus.map((r, i) => {
            const ri = rukuInfo(r);
            return (
              <button key={r} type="button" onClick={() => onPick(r)} title={`${ri.surahName} ${ri.startAyah}`} className={`rounded-2xl border px-1 py-2 text-center ${r === currentRuku ? "border-primary bg-primary/15" : "border-border bg-secondary/40"}`}>
                <span className="block text-sm font-bold text-foreground">{i + 1}</span>
                <span className="block truncate text-[9px] text-muted-foreground">{ri.surahName} {ri.startAyah}</span>
              </button>
            );
          })}
        </div>
        <p className="mt-3 text-[11px] text-muted-foreground">{ur ? "Sirf bookmark badalta hai — parhai log nahin hoti." : "This only moves your bookmark — nothing is marked as read."}</p>
      </div>
    </div>
  );
}

/** Gentle friction: must hold ~0.8s so a stray tap never advances the Ruku. */
function HoldButton({ label, hint, onDone, ms = 800, round, ariaLabel }: { label: ReactNode; hint: string; onDone: () => void; ms?: number; round?: boolean; ariaLabel?: string }) {
  const [progress, setProgress] = useState(0);
  const timer = useRef<number | null>(null);
  const start = () => {
    const t0 = performance.now();
    const tick = () => {
      const p = Math.min(1, (performance.now() - t0) / ms);
      setProgress(p);
      if (p >= 1) { timer.current = null; setProgress(0); onDone(); return; }
      timer.current = requestAnimationFrame(tick);
    };
    timer.current = requestAnimationFrame(tick);
  };
  const stop = () => { if (timer.current) cancelAnimationFrame(timer.current); timer.current = null; setProgress(0); };
  return (
    <button
      type="button"
      onPointerDown={start}
      onPointerUp={stop}
      onPointerLeave={stop}
      onPointerCancel={stop}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={ariaLabel}
      className={`relative h-full w-full touch-none select-none overflow-hidden bg-primary px-4 py-4 text-primary-foreground ${round ? "rounded-full bg-primary/85 px-2" : "rounded-2xl"}`}
    >
      <span className="absolute inset-y-0 left-0 bg-primary-foreground/25" style={{ width: `${progress * 100}%` }} />
      <span className="relative block text-sm font-extrabold">{label}</span>
      <span className="relative block text-[11px] opacity-80">{hint}</span>
    </button>
  );
}

function RepeatPopover({ ur, count, keepDays, onClose, onCount, onKeep }: { ur: boolean; count: number; keepDays: number; onClose: () => void; onCount: (c: number) => void; onKeep: (d: number) => void }) {
  useDismiss(onClose);
  const custom = keepDays !== 1 && keepDays !== 3;
  const [days, setDays] = useState(String(custom ? keepDays : 7));
  const chip = (on: boolean) => `rounded-full px-3 py-1.5 text-xs font-bold ${on ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`;
  return (
    <>
      <div className="fixed inset-0 z-40" onClick={onClose} />
      <div className="absolute bottom-full left-0 z-50 mb-2 w-72 rounded-2xl border border-border bg-card p-3 shadow-xl">
        <div className="flex items-center justify-between gap-2">
          <button type="button" aria-label="Minus one" className="icon-button" onClick={() => onCount(count - 1)}><Minus className="size-4" /></button>
          <span className="font-display text-2xl font-extrabold text-foreground">×{count}</span>
          <button type="button" aria-label="Plus one" className="icon-button" onClick={() => onCount(count + 1)}><Plus className="size-4" /></button>
          <button type="button" className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-destructive" onClick={() => { onCount(0); onClose(); }}>{ur ? "Sifar" : "Reset"}</button>
        </div>
        <p className="mt-3 mb-1.5 text-[11px] font-semibold text-muted-foreground">{ur ? "Ginti kitne din yaad rahe" : "Keep counts for"}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <button type="button" className={chip(keepDays === 1)} onClick={() => onKeep(1)}>{ur ? "1 din" : "1 day"}</button>
          <button type="button" className={chip(keepDays === 3)} onClick={() => onKeep(3)}>{ur ? "3 din" : "3 days"}</button>
          <span className={`inline-flex items-center gap-1 ${chip(custom)}`}>
            <input aria-label="Custom days" inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value.replace(/\D/g, "").slice(0, 2))} onBlur={() => days && onKeep(Number(days))} className="w-7 bg-transparent text-center outline-none" />
            <button type="button" onClick={() => onKeep(Number(days) || 1)}>{ur ? "din" : "days"}</button>
          </span>
        </div>
      </div>
    </>
  );
}

/** Wudu-safe stepping: moves 2 of 5 screen parts and flashes a line where the old edge was. */
function ScrollPill({ ur, pos, onMove }: { ur: boolean; pos?: { x: number; y: number } | undefined; onMove: (p: { x: number; y: number }) => void }) {
  const [drag, setDrag] = useState<{ x: number; y: number } | null>(null);
  const hold = useRef<number | null>(null);
  const dragging = useRef(false);
  const place = drag ?? pos ?? { x: 0.93, y: 0.72 };
  const startHold = (e: RPE) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    hold.current = window.setTimeout(() => { dragging.current = true; setDrag(place); haptic("confirm"); }, 450);
  };
  const moveHold = (e: RPE) => {
    if (!dragging.current) return;
    setDrag({ x: Math.min(0.95, Math.max(0.05, e.clientX / window.innerWidth)), y: Math.min(0.9, Math.max(0.08, e.clientY / window.innerHeight)) });
  };
  const endHold = () => {
    if (hold.current) window.clearTimeout(hold.current);
    hold.current = null;
    if (dragging.current && drag) onMove(drag);
    dragging.current = false; setDrag(null);
  };
  const [mark, setMark] = useState<number | null>(null);
  const [edge, setEdge] = useState({ top: true, bottom: false });
  const t = useRef<number | null>(null);
  useEffect(() => {
    const on = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setEdge({ top: window.scrollY <= 2, bottom: window.scrollY >= max - 2 });
    };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => { window.removeEventListener("scroll", on); window.removeEventListener("resize", on); };
  }, []);
  const go = (dir: 1 | -1) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const { target, marker } = stepScroll(window.innerHeight, window.scrollY, max, dir);
    if (target === window.scrollY) return;
    setMark(marker - target);
    if (t.current) window.clearTimeout(t.current);
    t.current = window.setTimeout(() => setMark(null), 650);
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: target, behavior: smooth ? "smooth" : "auto" });
  };
  const btn = "grid size-8 place-items-center rounded-full text-primary transition-opacity disabled:opacity-25";
  return (
    <>
      {mark !== null ? <div aria-hidden className="pointer-events-none fixed left-1/4 right-1/4 z-30 h-0.5 animate-[naik-mark_0.6s_ease-out_forwards] rounded-full bg-accent shadow-[0_0_8px_var(--accent)]" style={{ top: mark }} /> : null}
      <div className={`fixed z-40 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center rounded-full border border-primary/40 bg-primary/10 ${drag ? "ring-2 ring-primary" : ""}`} style={{ left: `${place.x * 100}%`, top: `${place.y * 100}%` }}>
        <button type="button" aria-label={ur ? "Ooper" : "Scroll up"} disabled={edge.top} className={btn} onClick={() => go(-1)}><ChevronUp className="size-5" /></button>
        <span role="button" aria-label={ur ? "Daba kar hilaein" : "Hold to move"} onPointerDown={startHold} onPointerMove={moveHold} onPointerUp={endHold} onPointerCancel={endHold} onContextMenu={(e) => e.preventDefault()} className="grid h-4 w-8 touch-none cursor-grab place-items-center"><span className="h-1 w-1 rounded-full bg-primary/60" /></span>
        <button type="button" aria-label={ur ? "Neeche" : "Scroll down"} disabled={edge.bottom} className={btn} onClick={() => go(1)}><ChevronDown className="size-5" /></button>
      </div>
    </>
  );
}
