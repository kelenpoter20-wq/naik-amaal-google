import { useState, type ReactNode } from "react";
import { useDismiss } from "@/hooks/use-dismiss";
import { createPortal } from "react-dom";

export function Sheet({
  title,
  description,
  children,
  onClose,
}: {
  title: string;
  description?: string;
  children: ReactNode;
  onClose: () => void;
}) {
  useDismiss(onClose);
  if (typeof document === "undefined") return null;
  return createPortal(
    <div
      className="fixed inset-0 z-40 flex items-end justify-center bg-background/80 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="surface solid-read max-h-[85vh] w-full max-w-md overflow-y-auto rounded-b-none p-5 sm:rounded-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-base font-extrabold text-foreground">{title}</h2>
        {description ? (
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
        ) : null}
        <div className="mt-4">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmSheet({
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "primary",
  requirePhrase,
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: "primary" | "destructive";
  requirePhrase?: string;
  onConfirm: () => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  return (
    <Sheet title={title} {...(description ? { description } : {})} onClose={onClose}>
      {children}
      <ConfirmActions
        confirmLabel={confirmLabel}
        cancelLabel={cancelLabel}
        tone={tone}
        {...(requirePhrase ? { requirePhrase } : {})}
        onConfirm={onConfirm}
        onClose={onClose}
      />
    </Sheet>
  );
}

export function ConfirmActions({
  confirmLabel,
  cancelLabel = "Cancel",
  tone = "primary",
  requirePhrase,
  disabled,
  onConfirm,
  onClose,
}: {
  confirmLabel: string;
  cancelLabel?: string;
  tone?: "primary" | "destructive";
  requirePhrase?: string;
  disabled?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}) {
  const [typed, setTyped] = useState("");
  const phraseOk = !requirePhrase || typed.trim().toUpperCase() === requirePhrase.toUpperCase();

  return (
    <div className="mt-5 space-y-3">
      {requirePhrase ? (
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-muted-foreground">
            Type <span className="font-mono text-foreground">{requirePhrase}</span> to continue
          </label>
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className="w-full rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm text-foreground focus:ring-2 focus:ring-ring focus:outline-none"
          />
        </div>
      ) : null}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 rounded-xl border border-border px-4 py-3 text-sm font-semibold text-foreground transition-colors hover:bg-secondary"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={disabled || !phraseOk}
          onClick={onConfirm}
          className={`flex-1 rounded-xl px-4 py-3 text-sm font-bold transition-opacity hover:opacity-90 disabled:opacity-40 ${
            tone === "destructive"
              ? "bg-destructive text-destructive-foreground"
              : "bg-primary text-primary-foreground"
          }`}
        >
          {confirmLabel}
        </button>
      </div>
    </div>
  );
}
