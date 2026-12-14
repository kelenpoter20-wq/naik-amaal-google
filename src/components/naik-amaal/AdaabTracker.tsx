import { useState } from "react";
import { DuroodCounter } from "./DuroodCounter";
import { ChevronDown, Eye, EyeOff, Pencil, Plus } from "lucide-react";
import {
  ADAAB_GROUP_FAZILAT,
  DEFAULT_ADAAB,
  barakahOn,
  text,
  type AdaabDef,
} from "@/lib/naik-amaal/extra";
import { useStore, newId } from "@/lib/naik-amaal/store";
import { useLang } from "@/lib/naik-amaal/i18n";
import { ToggleRow } from "./ToggleRow";
import { ItemIcon } from "./ItemIcon";
import { VerifiedReadingLinks } from "./VerifiedReadingLinks";

const GROUPS = [
  { id: "water", en: "Drinking water", ur: "Pani peene ke adaab", icon: "water" },
  { id: "dress", en: "Dressing", ur: "Kapray pehenne ke adaab", icon: "shirt" },
  { id: "sleep", en: "Sleeping", ur: "Sone ke adaab", icon: "bed" },
] as const;

export function AdaabTracker({
  date,
  disabled,
  compact = false,
}: {
  date: string;
  disabled?: boolean;
  compact?: boolean;
}) {
  const { data, update } = useStore();
  const lang = useLang();
  const ur = lang === "ur";
  const [open, setOpen] = useState<string | null>(compact ? null : "water");
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const logs = data.adaab_logs ?? [];
  const hidden = new Set(data.settings.hiddenItems ?? []);
  const all: AdaabDef[] = DEFAULT_ADAAB.concat(data.settings.customAdaab ?? []);
  const setLog = (id: string, patch: { done?: boolean; count?: number }) =>
    update((s) => {
      const current = (s.adaab_logs ?? []).find((x) => x.date === date && x.id === id);
      const adaab_logs = current
        ? s.adaab_logs.map((x) => (x === current ? { ...x, ...patch } : x))
        : s.adaab_logs.concat({ date, id, done: patch.done ?? true, ...patch });
      return { ...s, adaab_logs };
    });
  const toggleHidden = (id: string) =>
    update((s) => {
      const h = new Set(s.settings.hiddenItems ?? []);
      if (h.has(id)) h.delete(id);
      else h.add(id);
      return { ...s, settings: { ...s.settings, hiddenItems: [...h] } };
    });
  const addCustom = (group: AdaabDef["group"]) => {
    const label = draft.trim();
    if (!label) return;
    update((s) => ({
      ...s,
      settings: {
        ...s.settings,
        customAdaab: (s.settings.customAdaab ?? []).concat({
          id: newId("adab"),
          group,
          label: { en: label, ur: label },
        }),
      },
    }));
    setDraft("");
  };

  return (
    <div className="mt-5 border-t border-border pt-5">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-foreground">Daily Adaab</h3>
          {!compact ? (
            <p className="text-xs text-muted-foreground">
              {ur ? "Miss hon to koi points nahin katte" : "Bonus only — nothing is deducted"}
            </p>
          ) : null}
        </div>
        <div className="flex items-center gap-2">
          {!compact ? (
            <span className="rounded-xl bg-warning/15 px-2 py-1 text-xs font-bold text-warning">
              +{barakahOn(data, date)} Barakah
            </span>
          ) : null}
          <button
            type="button"
            aria-label="Edit adaab"
            onClick={() => setEditing((e) => !e)}
            className={`icon-button ${editing ? "!bg-primary !text-primary-foreground" : ""}`}
          >
            <Pencil className="size-3.5" />
          </button>
        </div>
      </div>
      {compact ? (
        <details className="mb-3">
          <summary className="flex cursor-pointer list-none items-center justify-between py-2 text-xs font-semibold text-foreground">
            <span>
              Durood-e-Pak{" "}
              <span className="ml-2 text-primary">
                {logs.find((x) => x.date === date && x.id === "durood")?.count ?? 0}
              </span>
            </span>
            <ChevronDown className="size-4 text-muted-foreground" />
          </summary>
          <DuroodCounter date={date} {...(disabled ? { disabled } : {})} />
        </details>
      ) : (
        <DuroodCounter date={date} {...(disabled ? { disabled } : {})} />
      )}
      <div className="space-y-3">
        {GROUPS.map((group) => {
          const items = all.filter((x) => x.group === group.id && (editing || !hidden.has(x.id)));
          const done = items.filter(
            (i) =>
              !hidden.has(i.id) && logs.some((x) => x.date === date && x.id === i.id && x.done),
          ).length;
          const total = items.filter((i) => !hidden.has(i.id)).length;
          const faz = ADAAB_GROUP_FAZILAT[group.id];
          return (
            <div
              key={group.id}
              className={
                compact
                  ? "overflow-hidden border-b border-border/50"
                  : "overflow-hidden rounded-xl border border-border bg-card"
              }
            >
              <button
                type="button"
                onClick={() => setOpen(open === group.id ? null : group.id)}
                className="flex w-full items-center gap-3 p-3 text-left"
                style={{ backgroundImage: "var(--gradient-header)" }}
              >
                <ItemIcon name={group.icon} />
                <span className="flex-1">
                  <span className="block text-sm font-bold text-foreground">
                    {ur ? group.ur : group.en}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {done}/{total}
                  </span>
                </span>
                <span className="h-1.5 w-16 overflow-hidden rounded-full bg-secondary">
                  <span
                    className="block h-full bg-primary"
                    style={{ width: `${total ? (done / total) * 100 : 0}%` }}
                  />
                </span>
                <ChevronDown
                  className={`size-4 text-muted-foreground transition-transform ${open === group.id ? "rotate-180" : ""}`}
                />
              </button>
              {open === group.id ? (
                <div className="space-y-2 p-2">
                  <VerifiedReadingLinks topics={["adab_daily"]} ur={ur} />
                  {items.map((item) => {
                    const checked = logs.some((x) => x.date === date && x.id === item.id && x.done);
                    if (editing)
                      return (
                        <div
                          key={item.id}
                          className={`flex items-center gap-2 rounded-2xl border border-border p-2.5 text-sm ${hidden.has(item.id) ? "opacity-50" : ""}`}
                        >
                          <span className="flex-1 text-foreground">{text(item.label, lang)}</span>
                          <button
                            type="button"
                            aria-label={hidden.has(item.id) ? "Show" : "Hide"}
                            onClick={() => toggleHidden(item.id)}
                            className="icon-button"
                          >
                            {hidden.has(item.id) ? (
                              <EyeOff className="size-4" />
                            ) : (
                              <Eye className="size-4" />
                            )}
                          </button>
                        </div>
                      );
                    return (
                      <ToggleRow
                        key={item.id}
                        label={text(item.label, lang)}
                        checked={checked}
                        disabled={disabled === true}
                        onToggle={() => setLog(item.id, { done: !checked })}
                      />
                    );
                  })}
                  {editing ? (
                    <form
                      className="flex gap-2"
                      onSubmit={(e) => {
                        e.preventDefault();
                        addCustom(group.id);
                      }}
                    >
                      <input
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        placeholder={ur ? "Naya adab likhein" : "Add your own adab"}
                        className="flex-1 rounded-2xl border border-border bg-background px-3 py-2 text-sm text-foreground"
                      />
                      <button type="submit" aria-label="Add" className="icon-button !size-9">
                        <Plus className="size-4" />
                      </button>
                    </form>
                  ) : null}
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
