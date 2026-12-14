import { haptic } from "@/lib/naik-amaal/haptics";
import { useEffect, useState } from "react";
import { Delete } from "lucide-react";
import { useT } from "@/lib/naik-amaal/i18n";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

/** Four-digit keypad. Calls onComplete as soon as the 4th digit lands. */
export function PinPad({
  title,
  subtitle,
  error,
  onComplete,
  onCancel,
}: {
  title: string;
  subtitle?: string;
  error?: string | null;
  onComplete: (pin: string) => void;
  onCancel?: () => void;
}) {
  const { t } = useT();
  const [pin, setPin] = useState("");

  useEffect(() => {
    if (error) { setPin(""); haptic("warn"); }
  }, [error]);

  const press = (k: string) => {
    if (k === "del") {
      setPin((p) => p.slice(0, -1));
      return;
    }
    setPin((p) => {
      const next = (p + k).slice(0, 4);
      if (next.length === 4) setTimeout(() => onComplete(next), 60);
      return next;
    });
  };

  return (
    <div className="w-full max-w-xs text-center">
      <h2 className="text-lg font-extrabold text-foreground">{title}</h2>
      {subtitle ? <p className="mt-1 text-xs text-muted-foreground">{subtitle}</p> : null}

      <div className="mt-5 flex justify-center gap-3">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className={`size-3.5 rounded-full transition-colors ${
              pin.length > i ? "bg-primary" : "bg-border"
            }`}
          />
        ))}
      </div>

      {error ? <p key={error} className="shake-once mt-3 text-xs font-semibold text-destructive">{error}</p> : null}

      <div className="mt-6 grid grid-cols-3 gap-2.5">
        {KEYS.map((k, i) =>
          k === "" ? (
            <span key={i} />
          ) : (
            <button
              key={i}
              type="button"
              onClick={() => press(k)}
              aria-label={k === "del" ? "Delete" : k}
              className="flex h-14 items-center justify-center rounded-2xl border border-border bg-card text-xl font-bold text-foreground transition-all active:scale-95 hover:bg-secondary"
            >
              {k === "del" ? <Delete aria-hidden className="size-5" /> : k}
            </button>
          ),
        )}
      </div>

      {onCancel ? (
        <button
          type="button"
          onClick={onCancel}
          className="mt-5 text-xs font-bold text-muted-foreground"
        >
          {t("cancel")}
        </button>
      ) : null}
    </div>
  );
}
