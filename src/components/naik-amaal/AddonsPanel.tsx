import { useState } from "react";
import { BookOpen, Info, Trash2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ADDON_TOPICS } from "@/lib/naik-amaal/bahar";
import { Card } from "./AppShell";
import { GuideSheet } from "./GuideSheet";
import { newId, useStore } from "@/lib/naik-amaal/store";
import { ADDONS, addonOn, GUIDES, type AddonId } from "@/lib/naik-amaal/addons";
import { DEFAULT_SLEEP, type SleepProfile } from "@/lib/naik-amaal/tahajjud";

const toHm = (m: number) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
const fromHm = (s: string) => { const [h, m] = s.split(":").map(Number); return ((h ?? 0) * 60 + (m ?? 0)) % 1440; };

export function AddonsPanel() {
  const { data, lang, update } = useStore();
  const ur = lang === "ur";
  const [guide, setGuide] = useState<AddonId | null>(null);
  const [name, setName] = useState("");
  const sleep: SleepProfile = data.sleep_profile ?? DEFAULT_SLEEP;
  const setSleep = (p: Partial<SleepProfile>) => update((s) => ({ ...s, sleep_profile: { ...(s.sleep_profile ?? DEFAULT_SLEEP), ...p } }));
  const setBlock = (i: number, k: "start" | "end", v: string) => setSleep({ blocks: sleep.blocks.map((b, j) => (j === i ? { ...b, [k]: fromHm(v) } : b)) });
  const toggle = (id: AddonId) => update((s) => ({ ...s, addons: { ...s.addons, [id]: !addonOn(s.addons, id) } }));
  const input = "rounded-2xl border border-border bg-secondary/40 px-2 py-1.5 text-sm text-foreground";

  return (
    <Card title={ur ? "Add-ons aur muhasaba" : "Add-ons & reflections"}>
      <p className="mb-3 text-xs text-muted-foreground">{ur ? "Jo zaroorat ho woh on karein. Rozana list halki rahe." : "Turn on only what you need — keeps the daily list light."}</p>
      <div className="space-y-2">
        {ADDONS.map((a) => {
          const on = addonOn(data.addons, a.id);
          return (
            <div key={a.id} className="flex items-center gap-2 rounded-xl border border-border p-3">
              <div className="flex-1"><p className="text-sm font-bold text-foreground">{ur ? a.title.ur : a.title.en}</p><p className="text-[11px] text-muted-foreground">{ur ? a.hint.ur : a.hint.en}</p></div>
              {ADDON_TOPICS[a.id] ? <Link to="/bahar/topic/$id" params={{ id: ADDON_TOPICS[a.id]![0]! }} aria-label={ur ? "Bahar-e-Shariat masail" : "Bahar-e-Shariat rulings"} className="p-1 text-primary"><BookOpen className="size-4" /></Link> : null}
              {GUIDES[a.id] ? <button type="button" aria-label="Details" onClick={() => setGuide(a.id)} className="p-1 text-primary"><Info className="size-4" /></button> : null}
              <button type="button" role="switch" aria-checked={on} aria-label={ur ? a.title.ur : a.title.en} onClick={() => toggle(a.id)} className={`relative h-6 w-11 rounded-full transition-colors ${on ? "bg-primary" : "bg-muted"}`}>
                <span className={`absolute top-0.5 size-5 rounded-full bg-background transition-all ${on ? "left-5" : "left-0.5"}`} />
              </button>
            </div>
          );
        })}
      </div>

      {addonOn(data.addons, "tahajjud") ? (
        <div className="mt-4 space-y-3 rounded-xl bg-secondary/40 p-3">
          <p className="text-sm font-bold text-foreground">{ur ? "Aap ki neend" : "Your sleep routine"}</p>
          {sleep.blocks.map((b, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
              <span>{ur ? `Neend ${i + 1}` : `Sleep ${i + 1}`}</span>
              <input type="time" value={toHm(b.start)} onChange={(e) => setBlock(i, "start", e.target.value)} className={input} />
              <span>→</span>
              <input type="time" value={toHm(b.end)} onChange={(e) => setBlock(i, "end", e.target.value)} className={input} />
              {sleep.blocks.length > 1 ? <button type="button" aria-label="Remove" onClick={() => setSleep({ blocks: sleep.blocks.filter((_, j) => j !== i) })}><Trash2 className="size-4" /></button> : null}
            </div>
          ))}
          {sleep.blocks.length < 3 ? <button type="button" onClick={() => setSleep({ blocks: sleep.blocks.concat({ start: 14 * 60, end: 16 * 60 }) })} className="text-xs font-bold text-primary">{ur ? "+ Doosri neend (shift / qailoola)" : "+ Another sleep (shift / nap)"}</button> : null}
          {([["wakeMins", ur ? "Poori tarah jaagne mein (min)" : "Minutes to fully wake"], ["wuduMins", ur ? "Wudu aur tayyari (min)" : "Wudu & getting ready (min)"], ["prayMins", ur ? "Namaz ka waqt (min)" : "Minutes to pray"]] as const).map(([k, label]) => (
            <label key={k} className="flex items-center justify-between gap-2 text-xs text-muted-foreground">{label}
              <input type="number" min={1} max={120} value={sleep[k]} onChange={(e) => setSleep({ [k]: Math.max(1, Math.min(120, Number(e.target.value) || 1)) })} className={`${input} w-20`} />
            </label>
          ))}
          <p className="text-[11px] text-muted-foreground">{ur ? "Note: yeh web app hai — asli alarm nahin baja sakti. “Calendar reminder” se phone ke calendar mein yaad-dihani lag jati hai; phone ki alarm app mein wahi waqt set karein." : "Note: this is a web app, so it can't ring a real alarm or require a puzzle to dismiss. Use “Add calendar reminder” on the home screen, and set the same time in your phone's alarm."}</p>
        </div>
      ) : null}

      {addonOn(data.addons, "sick") || addonOn(data.addons, "janazah") ? (
        <div className="mt-4 space-y-2 rounded-xl bg-secondary/40 p-3">
          <p className="text-sm font-bold text-foreground">{ur ? "Jin ko yaad rakhna hai" : "People to remember"}</p>
          {data.care_people.map((p) => (
            <div key={p.id} className="flex items-center justify-between text-xs text-foreground">
              <span>{p.name} · {p.kind === "sick" ? (ur ? "bemar" : "unwell") : (ur ? "marhoom" : "deceased")}</span>
              <button type="button" aria-label="Remove" onClick={() => update((s) => ({ ...s, care_people: s.care_people.filter((x) => x.id !== p.id) }))}><Trash2 className="size-4 text-muted-foreground" /></button>
            </div>
          ))}
          <div className="flex flex-wrap gap-2">
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder={ur ? "Naam" : "Name"} className={`${input} flex-1`} />
            {(["sick", "deceased"] as const).map((k) => (
              <button key={k} type="button" disabled={!name.trim()} onClick={() => { update((s) => ({ ...s, care_people: s.care_people.concat({ id: newId("c"), name: name.trim(), kind: k, since: new Date().toISOString() }) })); setName(""); }} className="rounded-2xl bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-40">
                {k === "sick" ? (ur ? "+ Bemar" : "+ Unwell") : (ur ? "+ Marhoom" : "+ Deceased")}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      {guide ? <GuideSheet id={guide} onClose={() => setGuide(null)} /> : null}
    </Card>
  );
}
