import { useMemo, useState } from "react";
import { Card } from "./AppShell";
import { ConfirmActions, Sheet } from "./ConfirmSheet";
import { QAZA_PRAYER_NAMES, formatDateDisplay } from "@/lib/naik-amaal/domain";
import { qazaProjection } from "@/lib/naik-amaal/selectors";
import { useStore } from "@/lib/naik-amaal/store";

type Mode = "add" | "fulfil";

export function QazaCard({ date }: { date: string }) {
  const { data, update } = useStore();
  const [target, setTarget] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>("add");
  const [amount, setAmount] = useState(1);
  const [step, setStep] = useState<1 | 2>(1);
  const [acknowledged, setAcknowledged] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const projection = useMemo(() => qazaProjection(data), [data]);

  const countOf = (name: string) =>
    data.qaza_tracker.find((q) => q.prayer_name === name)?.count ?? 0;

  const openSheet = (name: string) => {
    setTarget(name);
    setMode("add");
    setAmount(1);
    setStep(1);
    setAcknowledged(false);
  };

  const closeSheet = () => setTarget(null);

  const current = target ? countOf(target) : 0;
  const delta = mode === "add" ? amount : -Math.min(amount, current);
  const resulting = Math.max(0, current + delta);

  const commit = () => {
    if (!target) return;
    const name = target;
    update((s) => {
      const exists = s.qaza_tracker.find((q) => q.prayer_name === name);
      const qaza_tracker = exists
        ? s.qaza_tracker.map((q) =>
            q.prayer_name === name ? { ...q, count: Math.max(0, q.count + delta) } : q,
          )
        : s.qaza_tracker.concat({ prayer_name: name, count: Math.max(0, delta) });
      return {
        ...s,
        qaza_tracker,
        qaza_events: (s.qaza_events || []).concat({
          id: `qz-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          date,
          prayer_name: name,
          delta,
          created_at: new Date().toISOString(),
        }),
      };
    });
    closeSheet();
  };

  const events = useMemo(
    () =>
      [...(data.qaza_events || [])]
        .sort((a, b) => (a.created_at < b.created_at ? 1 : -1))
        .slice(0, 12),
    [data.qaza_events],
  );

  return (
    <Card title="Qaza tracker">
      <p className="mb-3 text-xs leading-relaxed text-muted-foreground">
        Missed prayers still owed. Every change asks for confirmation and is written to a history
        log — nothing moves by accident.
      </p>

      <div className="mb-4 grid grid-cols-3 gap-2">
        <Stat label="Still owed" value={String(projection.owed)} />
        <Stat label="Fulfilled" value={String(projection.fulfilled)} />
        <Stat label="Per week" value={String(projection.perWeek)} />
      </div>
      {projection.finishBy ? (
        <p className="mb-4 rounded-xl bg-primary/10 px-3 py-2 text-xs text-primary">
          At this pace you finish around {formatDateDisplay(projection.finishBy)}.
        </p>
      ) : projection.owed > 0 ? (
        <p className="mb-4 rounded-xl bg-secondary/60 px-3 py-2 text-xs text-muted-foreground">
          Fulfil a few this week and a projected completion date will appear here.
        </p>
      ) : null}

      <div className="space-y-2">
        {QAZA_PRAYER_NAMES.map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => openSheet(name)}
            className="flex w-full items-center justify-between rounded-xl border border-border/70 bg-secondary/40 px-3 py-3 text-left transition-colors hover:bg-secondary/70"
          >
            <span className="text-sm font-semibold text-foreground">{name}</span>
            <span className="flex items-center gap-3">
              <span className="text-sm font-extrabold text-foreground">{countOf(name)}</span>
              <span className="rounded-2xl border border-border px-2 py-1 text-[11px] font-bold text-muted-foreground">
                Adjust
              </span>
            </span>
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={() => setShowHistory((v) => !v)}
        className="mt-4 text-xs font-bold text-primary"
      >
        {showHistory ? "Hide history" : `History (${(data.qaza_events || []).length})`}
      </button>

      {showHistory ? (
        <ul className="mt-3 space-y-1.5">
          {events.length === 0 ? (
            <li className="text-xs text-muted-foreground">No Qaza changes recorded yet.</li>
          ) : (
            events.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between rounded-2xl bg-secondary/40 px-3 py-2 text-xs"
              >
                <span className="text-muted-foreground">
                  {formatDateDisplay(e.date)} · {e.prayer_name}
                </span>
                <span className={e.delta < 0 ? "font-bold text-primary" : "font-bold text-warning"}>
                  {e.delta < 0 ? `−${Math.abs(e.delta)} fulfilled` : `+${e.delta} added`}
                </span>
              </li>
            ))
          )}
        </ul>
      ) : null}

      {target ? (
        <Sheet
          title={`${target} — Qaza`}
          description={`You currently owe ${current} ${target} prayer${current === 1 ? "" : "s"}.`}
          onClose={closeSheet}
        >
          {step === 1 ? (
            <>
              <div className="mb-4 grid grid-cols-2 gap-2">
                <ModeButton active={mode === "add"} onClick={() => setMode("add")}>
                  Add missed
                </ModeButton>
                <ModeButton
                  active={mode === "fulfil"}
                  disabled={current === 0}
                  onClick={() => setMode("fulfil")}
                >
                  Mark fulfilled
                </ModeButton>
              </div>

              <div className="flex items-center justify-between rounded-xl bg-secondary/50 px-4 py-3">
                <StepButton label="Decrease amount" onClick={() => setAmount((a) => Math.max(1, a - 1))}>
                  −
                </StepButton>
                <input
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => {
                    const n = parseInt(e.target.value.replace(/\D/g, ""), 10);
                    setAmount(Number.isFinite(n) && n > 0 ? Math.min(n, 20000) : 1);
                  }}
                  className="w-24 bg-transparent text-center text-2xl font-extrabold text-foreground focus:outline-none"
                  aria-label="Number of prayers"
                />
                <StepButton label="Increase amount" onClick={() => setAmount((a) => a + 1)}>
                  +
                </StepButton>
              </div>

              {mode === "add" ? (
                <div className="mt-3">
                  <p className="mb-2 text-xs text-muted-foreground">
                    Starting out? Estimate from a period of missed prayers:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[
                      { label: "1 week", n: 7 },
                      { label: "1 month", n: 30 },
                      { label: "6 months", n: 182 },
                      { label: "1 year", n: 365 },
                      { label: "5 years", n: 1825 },
                    ].map((p) => (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setAmount(p.n)}
                        className="rounded-2xl border border-border px-3 py-1.5 text-xs font-semibold text-foreground transition-colors hover:bg-secondary"
                      >
                        {p.label}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <p className="mt-3 rounded-xl bg-warning/10 px-3 py-2 text-xs text-warning">
                  Only mark prayers you have actually performed. This cannot be undone except by
                  adding them back.
                </p>
              )}

              <ConfirmActions
                confirmLabel="Review change"
                onConfirm={() => setStep(2)}
                onClose={closeSheet}
              />
            </>
          ) : (
            <>
              <div className="space-y-2 rounded-xl bg-secondary/50 p-4 text-sm">
                <Row label="Prayer" value={target} />
                <Row label="Action" value={mode === "add" ? "Add missed" : "Mark fulfilled"} />
                <Row label="Amount" value={String(Math.abs(delta))} />
                <Row label="Owed now" value={String(current)} />
                <Row label="Owed after" value={String(resulting)} />
              </div>

              {mode === "fulfil" ? (
                <label className="mt-4 flex items-start gap-3 rounded-xl border border-border px-3 py-3 text-xs text-foreground">
                  <input
                    type="checkbox"
                    checked={acknowledged}
                    onChange={(e) => setAcknowledged(e.target.checked)}
                    className="mt-0.5 size-4 accent-current"
                  />
                  <span>
                    I confirm I have actually prayed these {Math.abs(delta)} {target} prayer
                    {Math.abs(delta) === 1 ? "" : "s"}.
                  </span>
                </label>
              ) : null}

              <ConfirmActions
                confirmLabel={mode === "add" ? "Add to Qaza" : "Confirm fulfilled"}
                cancelLabel="Back"
                tone={mode === "fulfil" ? "destructive" : "primary"}
                disabled={mode === "fulfil" && !acknowledged}
                onConfirm={commit}
                onClose={() => setStep(1)}
              />
            </>
          )}
        </Sheet>
      ) : null}
    </Card>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-bold text-foreground">{value}</span>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-secondary/60 px-2 py-2.5 text-center">
      <div className="text-sm font-extrabold text-foreground">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}

function ModeButton({
  active,
  disabled,
  onClick,
  children,
}: {
  active: boolean;
  disabled?: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`rounded-xl border px-3 py-2.5 text-sm font-bold transition-colors disabled:opacity-40 ${
        active
          ? "border-primary bg-primary/15 text-primary"
          : "border-border bg-card text-muted-foreground"
      }`}
    >
      {children}
    </button>
  );
}

function StepButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="size-10 rounded-xl border border-border bg-card text-lg font-bold text-foreground transition-colors hover:bg-secondary"
    >
      {children}
    </button>
  );
}
