import { useRef, useState } from "react";

/** Must be pressed and held ~1.2s, so a stray tap never confirms. */
export function HoldConfirm({ label, hint, onDone, tone = "primary", disabled }: { label: string; hint: string; onDone: () => void; tone?: "primary" | "destructive"; disabled?: boolean }) {
  const [p, setP] = useState(0);
  const raf = useRef<number | null>(null);
  const start = () => {
    if (disabled) return;
    const t0 = performance.now();
    const tick = () => {
      const v = Math.min(1, (performance.now() - t0) / 1200);
      setP(v);
      if (v >= 1) { raf.current = null; setP(0); onDone(); return; }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  const stop = () => { if (raf.current) cancelAnimationFrame(raf.current); raf.current = null; setP(0); };
  return (
    <button type="button" disabled={disabled} onPointerDown={start} onPointerUp={stop} onPointerLeave={stop} onPointerCancel={stop} onContextMenu={e => e.preventDefault()}
      className={`relative w-full touch-none select-none overflow-hidden rounded-xl px-4 py-3.5 disabled:opacity-40 ${tone === "destructive" ? "bg-destructive text-destructive-foreground" : "bg-primary text-primary-foreground"}`}>
      <span className="absolute inset-y-0 left-0 bg-background/25" style={{ width: `${p * 100}%` }} />
      <span className="relative block text-sm font-extrabold">{label}</span>
      <span className="relative block text-[11px] opacity-80">{hint}</span>
    </button>
  );
}
