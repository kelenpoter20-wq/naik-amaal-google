import { useState } from "react";
import { Check, ChevronDown, Info, X } from "lucide-react";
import { Card } from "./AppShell";
import { GuideSheet } from "./GuideSheet";
import { useStore, type MuhasabaEntry, type TawbahNote } from "@/lib/naik-amaal/store";
import { addonOn, HELP_CHIPS, IKHLAS_CHOICES, PARENT_CHECKS, RUMOUR_CHECKS, type AddonId } from "@/lib/naik-amaal/addons";
import { suggestFrom } from "@/lib/naik-amaal/suggest";
import type { LocalText } from "@/lib/naik-amaal/extra";

const chip = (on: boolean) =>
  `rounded-full border px-2.5 py-1.5 text-[11px] font-semibold transition-colors disabled:opacity-50 ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-secondary/40 text-foreground"}`;

export function MuhasabaPanel({ date, editable, reflection }: { date: string; editable: boolean; reflection: string }) {
  const { data, lang, update } = useStore();
  const ur = lang === "ur";
  const t = (x: LocalText) => (ur ? x.ur : x.en);
  const [guide, setGuide] = useState<AddonId | null>(null);
  const [open, setOpen] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const on = (id: AddonId) => addonOn(data.addons, id);
  const entry: MuhasabaEntry = data.muhasaba.find((m) => m.date === date) ?? { date };
  const patch = (p: Partial<MuhasabaEntry>) =>
    update((s) => {
      const rest = s.muhasaba.filter((m) => m.date !== date);
      const cur = s.muhasaba.find((m) => m.date === date) ?? { date };
      return { ...s, muhasaba: rest.concat({ ...cur, ...p }) };
    });
  const toggleIn = (key: "parents" | "rumours" | "help", id: string) => {
    const list = entry[key] ?? [];
    patch({ [key]: list.includes(id) ? list.filter((x) => x !== id) : list.concat(id) });
  };
  const sins = data.sins_avoided.filter((s) => s.date === date);
  const tawbahFor = (name: string): TawbahNote => data.tawbah.find((x) => x.date === date && x.sin_name === name) ?? { date, sin_name: name };
  const patchTawbah = (name: string, p: Partial<TawbahNote>) =>
    update((s) => ({
      ...s,
      tawbah: s.tawbah.filter((x) => !(x.date === date && x.sin_name === name)).concat({ ...tawbahFor(name), ...p }),
      sins_avoided: p.done ? s.sins_avoided.map((x) => (x.date === date && x.sin_name === name ? { ...x, istighfar: true } : x)) : s.sins_avoided,
    }));
  const qs: [AddonId, boolean][] = [
    ["ikhlas", Boolean(entry.ikhlas)], ["parents", Boolean(entry.parents?.length)], ["learning", Boolean(entry.learned)],
    ["helping", Boolean(entry.help?.length)], ["rumours", Boolean(entry.rumours?.length)],
  ];
  const asked = qs.filter(([id]) => on(id)).length;
  const answered = qs.filter(([id, v]) => on(id) && v).length;
  const suggestions = suggestFrom(reflection, data.addons, data.dismissed_suggestions);
  const Info_ = ({ id }: { id: AddonId }) => (
    <button type="button" aria-label={ur ? "Tafseel" : "Details"} onClick={() => setGuide(id)} className="rounded-full p-1 text-primary hover:bg-primary/10"><Info className="size-4" /></button>
  );
  const Head = ({ id, title }: { id: AddonId; title: string }) => (
    <div className="mb-1.5 flex items-center justify-between"><p className="text-[13px] font-bold text-foreground">{title}</p><Info_ id={id} /></div>
  );

  return (
    <>
      {suggestions.length ? (
        <div className="space-y-2">
          {suggestions.map((sg) => (
            <div key={sg.id} className="flex items-start gap-2 rounded-2xl border border-primary/30 bg-primary/10 p-3">
              <p className="flex-1 text-xs leading-relaxed text-foreground">{ur ? sg.ur : sg.en}</p>
              {sg.addon ? (
                <button type="button" onClick={() => update((s) => ({ ...s, addons: { ...s.addons, [sg.addon!]: true } }))} className="rounded-2xl bg-primary px-3 py-1.5 text-[11px] font-bold text-primary-foreground">{ur ? "On karein" : "Turn on"}</button>
              ) : null}
              <button type="button" aria-label={ur ? "Band" : "Dismiss"} onClick={() => update((s) => ({ ...s, dismissed_suggestions: s.dismissed_suggestions.concat(sg.id) }))} className="p-1 text-muted-foreground"><X className="size-4" /></button>
            </div>
          ))}
        </div>
      ) : null}

      <Card>
        <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} className="flex w-full items-center justify-between text-left">
          <span>
            <span className="block text-sm font-bold text-foreground">{ur ? "Muhasaba — apna hisaab" : "Muhasaba — self-accounting"}</span>
            <span className="block text-[11px] text-muted-foreground">{answered} / {asked} {ur ? "jawab diye" : "answered"}</span>
          </span>
          <ChevronDown className={`size-5 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
        </button>
        {open ? <div className="mt-4 space-y-4">
          {on("ikhlas") ? (
            <div>
              <Head id="ikhlas" title={ur ? "Aaj ke aamal kis ke liye thay?" : "Who were today's deeds for?"} />
              <div className="flex flex-wrap gap-2">
                {IKHLAS_CHOICES.map((c) => (
                  <button key={c.id} type="button" disabled={!editable} onClick={() => patch({ ikhlas: entry.ikhlas === c.id ? undefined : c.id })} className={chip(entry.ikhlas === c.id)}>{t(c.label)}</button>
                ))}
              </div>
              {entry.ikhlas === "mixed" || entry.ikhlas === "people" ? (
                <p className="mt-2 rounded-2xl bg-secondary/60 px-3 py-2 text-xs text-foreground">{ur ? "Imaandari ka shukriya. Kal amal se pehle ek lamha: “Ya Allah, Tere liye.” Amal na chhorein — niyyat durust karein." : "Thank you for being honest. Tomorrow, one second before each deed: “For You, Ya Allah.” Don't drop the deed — fix the intention."}</p>
              ) : null}
            </div>
          ) : null}

          {on("parents") ? (
            <div>
              <Head id="parents" title={ur ? "Walidain se sulook" : "How I treated my parents"} />
              <div className="flex flex-wrap gap-2">
                {PARENT_CHECKS.map((c) => <button key={c.id} type="button" disabled={!editable} onClick={() => toggleIn("parents", c.id)} className={chip(Boolean(entry.parents?.includes(c.id)))}>{t(c.label)}</button>)}
              </div>
              {noteOpen || entry.parentsNote ? <input disabled={!editable} defaultValue={entry.parentsNote ?? ""} onBlur={(e) => patch({ parentsNote: e.target.value })} placeholder={ur ? "Kal un ke liye kya aasan karoon?" : "What can I make easier for them tomorrow?"} className="mt-2 w-full rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground" /> : <button type="button" disabled={!editable} onClick={() => setNoteOpen(true)} className="mt-2 text-[11px] font-bold text-primary">+ {ur ? "Note likhein" : "Add note"}</button>}
            </div>
          ) : null}

          {on("learning") ? (
            <div>
              <Head id="learning" title={ur ? "Aaj Deen ka kuch naya seekha?" : "Learned something new about Deen?"} />
              <button type="button" disabled={!editable} onClick={() => patch({ learned: !entry.learned })} className={chip(Boolean(entry.learned))}>{entry.learned ? <Check className="mr-1 inline size-3.5" /> : null}{ur ? "Haan, seekha" : "Yes, I learned"}</button>
              {entry.learned ? <input disabled={!editable} defaultValue={entry.learnedNote ?? ""} onBlur={(e) => patch({ learnedNote: e.target.value })} placeholder={ur ? "Kya seekha? (ek line)" : "What did you learn? (one line)"} className="mt-2 w-full rounded-xl border border-border bg-secondary/40 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground" /> : null}
            </div>
          ) : null}

          {on("helping") ? (
            <div>
              <Head id="helping" title={ur ? "Kisi ki naiki mein madad ki?" : "Helped someone do good?"} />
              {(["teach", "encourage", "practical"] as const).map((k) => (
                <div key={k} className="mb-2">
                  <p className="mb-1 text-[11px] font-bold uppercase text-muted-foreground">{k === "teach" ? (ur ? "Sikhaya" : "Taught") : k === "encourage" ? (ur ? "Targheeb" : "Encouraged") : (ur ? "Amli madad" : "Practical help")}</p>
                  <div className="flex flex-wrap gap-2">{HELP_CHIPS.filter((c) => c.kind === k).map((c) => <button key={c.id} type="button" disabled={!editable} onClick={() => toggleIn("help", c.id)} className={chip(Boolean(entry.help?.includes(c.id)))}>{t(c.label)}</button>)}</div>
                </div>
              ))}
            </div>
          ) : null}

          {on("rumours") ? (
            <div>
              <Head id="rumours" title={ur ? "Zabaan aur forward ki hifazat" : "Guarding what I spread"} />
              <div className="flex flex-wrap gap-2">{RUMOUR_CHECKS.map((c) => <button key={c.id} type="button" disabled={!editable} onClick={() => toggleIn("rumours", c.id)} className={chip(Boolean(entry.rumours?.includes(c.id)))}>{t(c.label)}</button>)}</div>
            </div>
          ) : null}
        </div> : null}
      </Card>

      {sins.length ? (
        <Card title={ur ? "Foran tauba" : "Repent right away"}>
          <p className="mb-3 text-xs text-muted-foreground">{ur ? "Sirf aap ke phone par. Din ke aakhir ka intezar na karein." : "Private to your phone. Don't wait for the end of the day."}</p>
          <div className="space-y-3">
            {sins.map((s) => {
              const n = tawbahFor(s.sin_name);
              const field = (key: "cause" | "plan" | "right", ph: string) => (
                <input disabled={!editable} defaultValue={n[key] ?? ""} onBlur={(e) => patchTawbah(s.sin_name, { [key]: e.target.value })} placeholder={ph} className="w-full rounded-2xl border border-border bg-secondary/40 px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground" />
              );
              return (
                <div key={s.sin_name} className="space-y-2 rounded-xl border border-border p-3">
                  <p className="text-sm font-bold text-foreground">{s.sin_name}</p>
                  {field("cause", ur ? "Kis wajah se hua?" : "What led to it?")}
                  {field("plan", ur ? "Agli baar kaise bachunga?" : "How will I avoid it next time?")}
                  {field("right", ur ? "Kisi ka haq? (maafi / wapsi)" : "Anyone's right to restore? (apology / return)")}
                  <button type="button" disabled={!editable} onClick={() => patchTawbah(s.sin_name, { done: !n.done })} className={chip(Boolean(n.done || s.istighfar))}>{n.done || s.istighfar ? "✓ " : ""}{ur ? "Sachi tauba ki — Astaghfirullah" : "Sincerely repented — Astaghfirullah"}</button>
                </div>
              );
            })}
          </div>
        </Card>
      ) : null}

      {guide ? <GuideSheet id={guide} onClose={() => setGuide(null)} /> : null}
    </>
  );
}

export function ClosingChecks({ date, editable }: { date: string; editable: boolean }) {
  const { data, lang, update } = useStore();
  const ur = lang === "ur";
  const [guide, setGuide] = useState(false);
  const entry: MuhasabaEntry = data.muhasaba.find((m) => m.date === date) ?? { date };
  const sins = data.sins_avoided.filter((s) => s.date === date);
  const allRepented = sins.length > 0 && sins.every((s) => s.istighfar);
  const patch = (p: Partial<MuhasabaEntry>) =>
    update((s) => {
      const cur = s.muhasaba.find((m) => m.date === date) ?? { date };
      return { ...s, muhasaba: s.muhasaba.filter((m) => m.date !== date).concat({ ...cur, ...p }) };
    });
  const repentAll = () =>
    update((s) => {
      const next = !allRepented;
      const cur = s.muhasaba.find((m) => m.date === date) ?? { date };
      return {
        ...s,
        sins_avoided: s.sins_avoided.map((x) => (x.date === date ? { ...x, istighfar: next } : x)),
        muhasaba: s.muhasaba.filter((m) => m.date !== date).concat({ ...cur, istighfar: next }),
      };
    });
  const Row = ({ on, onClick, title, body }: { on: boolean; onClick: () => void; title: string; body: string }) => (
    <button type="button" disabled={!editable} onClick={onClick} aria-pressed={on} className={`flex w-full items-start gap-2 rounded-xl border px-3 py-2 text-left disabled:opacity-50 ${on ? "border-primary bg-primary/10" : "border-border bg-secondary/30"}`}>
      <span className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-xl border ${on ? "border-primary bg-primary text-primary-foreground" : "border-border"}`}>{on ? <Check className="size-3.5" /> : null}</span>
      <span><span className="block text-xs font-bold text-foreground">{title}</span><span className="block text-[11px] leading-snug text-muted-foreground">{body}</span></span>
    </button>
  );
  if (!addonOn(data.addons, "closing")) return null;
  return (
    <div className="mt-4 space-y-2">
      <div className="flex items-center justify-between">
        <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{ur ? "Din samettay hue" : "Before you close"}</p>
        <button type="button" aria-label={ur ? "Tafseel" : "Details"} onClick={() => setGuide(true)} className="rounded-full p-1 text-primary hover:bg-primary/10"><Info className="size-4" /></button>
      </div>
      {sins.length ? <Row on={allRepented} onClick={repentAll} title={ur ? "Foran tauba ki?" : "Repented right away?"} body={ur ? "Der ho gayi to abhi tauba kar lein — Astaghfirullah." : "If you delayed, repent now — Astaghfirullah."} /> : null}
      <Row on={Boolean(entry.kalimah)} onClick={() => patch({ kalimah: !entry.kalimah })} title={ur ? "Tajdeed-e-Imaan" : "Renew your Imaan"} body={ur ? "Anjaane mein koi lafz nikal jata hai — Islam qubool karne ki niyyat se parhein: La ilaha illallah Muhammadur Rasulullah ﷺ" : "A word can slip unknowingly — say with the niyyat of accepting Islam: La ilaha illallah Muhammadur Rasulullah ﷺ"} />
      <Row on={Boolean(entry.isal)} onClick={() => patch({ isal: !entry.isal })} title={ur ? "Isal-e-Sawab" : "Share the reward"} body={ur ? "Aaj ki naikiyon ka sawab tamam Muslimon ko pohanchayein." : "Gift the reward of today's good deeds to all Muslims."} />
      {guide ? <GuideSheet id="closing" onClose={() => setGuide(false)} /> : null}
    </div>
  );
}
