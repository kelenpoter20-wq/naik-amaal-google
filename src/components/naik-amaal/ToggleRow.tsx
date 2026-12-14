import type { ReactNode } from "react";
import { Check, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ToggleRow({
  icon,
  label,
  meta,
  checked,
  disabled,
  onToggle,
  tone = "primary",
  compact = false,
  onLearn,
  learnLabel = "Learn more",
}: {
  icon?: ReactNode;
  label: string;
  meta?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onToggle: () => void;
  tone?: "primary" | "destructive";
  compact?: boolean;
  onLearn?: (() => void) | undefined;
  learnLabel?: string;
}) {
  const active =
    tone === "destructive"
      ? "border-destructive bg-destructive text-destructive-foreground"
      : "border-primary bg-primary text-primary-foreground";
  return (
    <div
      className={`grid grid-cols-[minmax(0,1fr)_auto] items-center ${compact ? "border-b border-border/50 last:border-0" : "rounded-xl border border-border/70 bg-secondary/40"}`}
    >
      <Button
        variant="ghost"
        onClick={onToggle}
        disabled={disabled}
        aria-pressed={checked}
        className={`h-auto min-h-14 min-w-0 justify-start gap-3 whitespace-normal px-2 py-2.5 text-left ${compact ? "rounded-xl" : "rounded-xl px-3 py-3"}`}
      >
        {icon}
        <span className="min-w-0 flex-1">
          <span className="block text-[13px] leading-relaxed font-semibold text-foreground">
            {label}
          </span>
          {meta ? <span className="mt-0.5 block text-xs text-muted-foreground">{meta}</span> : null}
        </span>
        <span
          className={`flex size-5 shrink-0 items-center justify-center rounded-xl border ${checked ? active : "border-border text-muted-foreground"}`}
        >
          {checked ? <Check className="size-3.5" /> : null}
        </span>
      </Button>
      {onLearn ? (
        <Button
          variant="ghost"
          size="icon"
          onClick={onLearn}
          title={learnLabel}
          aria-label={`${learnLabel}: ${label}`}
          className="size-8 shrink-0 text-muted-foreground"
        >
          <Info />
        </Button>
      ) : null}
    </div>
  );
}
