import { useRef, type PointerEvent } from "react";
import { Info, Sunrise, Sun, Sunset, Moon, MoonStar } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PrayerQuality } from "@/lib/naik-amaal/domain";
import type { QualityOption } from "@/lib/naik-amaal/profiles";
import { useLang } from "@/lib/naik-amaal/i18n";

const TONE: Record<PrayerQuality, string> = {
  jamaat: "bg-primary text-primary-foreground border-primary hover:bg-primary/90",
  on_time: "bg-primary/15 text-primary border-primary/40 hover:bg-primary/20",
  late: "bg-warning/15 text-warning border-warning/40 hover:bg-warning/20",
  missed: "bg-destructive/15 text-destructive border-destructive/40 hover:bg-destructive/20",
};
const ICONS = { Fajr: Sunrise, Zuhr: Sun, Asr: Sunset, Maghrib: Moon, Isha: MoonStar };

export function PrayerQualityRow({
  name,
  value,
  options,
  disabled,
  onChange,
  onLearn,
}: {
  name: string;
  value: PrayerQuality | null;
  options: QualityOption[];
  disabled?: boolean;
  scoring?: "points" | "stars";
  onChange: (q: PrayerQuality) => void;
  onLearn?: () => void;
}) {
  const lang = useLang();
  const start = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const finishSwipe = (event: PointerEvent<HTMLDivElement>) => {
    const origin = start.current;
    start.current = null;
    if (disabled || !origin) return;
    const dx = event.clientX - origin.x,
      dy = event.clientY - origin.y;
    if (Math.abs(dx) < 55 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    swiped.current = true;
    const quality = dx > 0 ? options[0]?.id : options.find((q) => q.id === "missed")?.id;
    if (quality) onChange(quality);
  };
  const Icon = ICONS[name as keyof typeof ICONS] ?? Sun;
  return (
    <div
      role="group"
      aria-label={name}
      className="grid touch-pan-y grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-2 border-b border-border/50 py-2 last:border-0 sm:grid-cols-[5.5rem_minmax(0,1fr)]"
      onPointerDown={(e) => {
        swiped.current = false;
        start.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={finishSwipe}
      onPointerCancel={() => {
        start.current = null;
      }}
      onClickCapture={(e) => {
        if (swiped.current) {
          e.preventDefault();
          e.stopPropagation();
          swiped.current = false;
        }
      }}
    >
      <span className="flex min-w-0 items-center gap-1.5 text-xs font-bold text-foreground sm:text-sm">
        <Icon className="hidden size-4 shrink-0 text-muted-foreground sm:block" aria-hidden />
        {name}
        {onLearn ? (
          <Button
            variant="ghost"
            size="icon"
            title={`Learn about ${name}`}
            aria-label={`Learn about ${name}`}
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={onLearn}
            className="size-6 shrink-0 p-0 text-muted-foreground"
          >
            <Info />
          </Button>
        ) : null}
      </span>
      <div className="grid min-w-0 grid-cols-4 gap-1">
        {options.map((q) => (
          <Button
            key={q.id}
            variant="ghost"
            disabled={disabled}
            onClick={() => onChange(q.id)}
            title={q.hint}
            aria-label={`${name}: ${lang === "ur" ? q.labelUr : q.label}`}
            aria-pressed={value === q.id}
            className={`h-11 min-w-0 whitespace-normal rounded-xl border px-0.5 text-[10px] leading-tight font-bold sm:text-[11px] ${value === q.id ? TONE[q.id] : "border-border/60 text-muted-foreground hover:bg-secondary"}`}
          >
            {lang === "ur" ? q.shortUr : q.short}
          </Button>
        ))}
      </div>
    </div>
  );
}
