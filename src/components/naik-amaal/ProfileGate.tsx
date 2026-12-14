import { useState, type ReactNode } from "react";
import { PinPad } from "./PinPad";
import { useT } from "@/lib/naik-amaal/i18n";
import {
  activeProfile,
  isUnlocked,
  markUnlocked,
  setActiveProfile,
  useRoot,
  verifyPin,
  type Profile,
} from "@/lib/naik-amaal/store";

/**
 * The app opens straight to Today unless the active profile asked to be
 * locked. Only then does the profile picker (and PIN keypad) appear.
 */
export function ProfileGate({ children }: { children: ReactNode }) {
  const { root, ready } = useRoot();
  const { t } = useT();
  const [pending, setPending] = useState<Profile | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!ready) return <>{children}</>;

  const current = activeProfile(root);
  const locked = Boolean(current.pinHash) && current.lockOnOpen === true && !isUnlocked(current.id);
  if (!locked) return <>{children}</>;

  const choose = (p: Profile) => {
    setError(null);
    if (!p.pinHash || !p.lockOnOpen) {
      setActiveProfile(p.id);
      markUnlocked(p.id);
      return;
    }
    setPending(p);
  };

  const submit = async (pin: string) => {
    if (!pending) return;
    if (await verifyPin(pending, pin)) {
      setActiveProfile(pending.id);
      markUnlocked(pending.id);
      setPending(null);
      return;
    }
    setError(t("wrong_pin"));
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-6">
      {pending ? (
        <PinPad
          title={pending.name}
          subtitle={t("enter_pin")}
          error={error}
          onComplete={(pin) => void submit(pin)}
          onCancel={() => {
            setPending(null);
            setError(null);
          }}
        />
      ) : (
        <div className="w-full max-w-xs text-center">
          <p className="text-3xl">🕌</p>
          <h1 className="mt-3 text-xl font-extrabold text-foreground">{t("app_name")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("choose_profile")}</p>
          <ul className="mt-6 space-y-2">
            {root.profiles.map((p) => (
              <li key={p.id}>
                <button
                  type="button"
                  onClick={() => choose(p)}
                  className="w-full rounded-2xl border border-border bg-card px-4 py-4 text-left text-sm font-bold text-foreground transition-all active:scale-[0.99] hover:bg-secondary"
                >
                  {p.name}
                  <span className="ml-2 text-xs font-medium text-muted-foreground">
                    {p.pinHash && p.lockOnOpen ? "🔒" : ""}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
