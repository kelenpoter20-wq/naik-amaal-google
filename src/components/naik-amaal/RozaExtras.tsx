import { useEffect, useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BookOpen, Minus, Plus } from "lucide-react";
import { Card } from "@/components/naik-amaal/AppShell";
import { Sheet } from "@/components/naik-amaal/ConfirmSheet";
import { useStore, type RozaLog } from "@/lib/naik-amaal/store";
import { getTodayStr } from "@/lib/naik-amaal/domain";
import { toHijri } from "@/lib/naik-amaal/hijri";
import { nowIn, type PrayerCache } from "@/lib/naik-amaal/prayerTimes";
import { BAND_TEXT, fastWindow } from "@/lib/naik-amaal/prayerEstimate";
import { OFFICIAL_APP } from "@/components/naik-amaal/PrayerTimesCard";
import { emptyRozaExtra, fastForbidden, kaffarahRun, qazaSummary, shawwalCount, type RozaExtra } from "@/lib/naik-amaal/roza";
import { formatRs } from "@/lib/naik-amaal/zakat";

function useExtra() {
  const { data, update } = useStore();
  const ex: RozaExtra = { ...emptyRozaExtra(), ...(data.roza_extra ?? {}) };
  const set = (fn: (e: RozaExtra) => RozaExtra) => update(s => ({ ...s, roza_extra: fn({ ...emptyRozaExtra(), ...(s.roza_extra ?? {}) }) }));
  return { ex, set };
}
const useNow = () => { const [n, setN] = useState<Date | null>(null); useEffect(() => { setN(new Date()); const t = setInterval(() => setN(new Date()), 60000); return () => clearInterval(t); }, []); return n; };

/** Sehri/Iftar as estimated bands, never exact minutes. */
export function FastTimeCard({ cache, ur, ramadanDay }: { cache: PrayerCache | null; ur: boolean; ramadanDay: number | null }) {
  const { data } = useStore();
  const now = useNow();
  if (!cache || !now) return null;
  const w = fastWindow(cache, nowIn(cache.loc.tz, now).mins, data.settings.prayerMargin ?? "normal");
  const band = w.band ? BAND_TEXT[w.band][ur ? "ur" : "en"] : "";
  const line = w.phase === "sehri" ? (ur ? `Sehri khatam hone mein ${band}` : `Sehri ends in ${band}`) : w.phase === "fasting" ? (ur ? `Iftar mein ${band}` : `Iftar in ${band}`) : (ur ? "Iftar ho chuka — Sehri ki niyyat kar lein" : "Iftar time has passed — make the niyyah for tomorrow");
  return <section className="surface p-4" style={{ backgroundImage: "var(--gradient-header)" }}>
    {ramadanDay ? <p className="text-xs font-bold text-primary">{ur ? `Ramadan ka ${ramadanDay}va din` : `Ramadan day ${ramadanDay} of 29/30`}</p> : null}
    <p className="font-display text-xl font-extrabold text-foreground">{line}</p>
    <p className="mt-1 text-[11px] text-muted-foreground">{ur ? "Yeh andaza hai, ehtiyaat ke saath. Theek minute ke liye:" : "An estimate with safety margins. For exact minutes:"} <a href={OFFICIAL_APP} target="_blank" rel="noreferrer" className="font-bold text-primary underline">{ur ? "Dawat-e-Islami Prayer Times app" : "Dawat-e-Islami Prayer Times app"}</a></p>
  </section>;
}

/** Tap any Ramadan day to fix it. */
export function RamadanCalendar({ ur, women }: { ur: boolean; women: boolean }) {
  const { data, update } = useStore();
  const now = useNow();
  const off = data.settings.hijriOffset ?? -1;
  const [pick, setPick] = useState<string | null>(null);
  const days = useMemo(() => {
    if (!now) return [] as { date: string; day: number }[];
    const out: { date: string; day: number }[] = []; let year = 0;
    for (let i = 0; i < 380; i++) {
      const d = new Date(now.getTime() - i * 864e5); const h = toHijri(d, off);
      if (h.month === 9 && (!year || h.year === year)) { year = h.year; out.unshift({ date: getTodayStr(d), day: h.day }); }
      else if (year) break;
    }
    return out;
  }, [now, off]);
  if (!days.length) return null;
  const log = (date: string) => (data.roza ?? []).find(r => r.date === date);
  const setLog = (date: string, l: RozaLog | null) => update(s => ({ ...s, roza: (s.roza ?? []).filter(r => r.date !== date).concat(l ? [l] : []) }));
  const reasons: NonNullable<RozaLog["reason"]>[] = ["travel", "illness", ...(women ? ["haiz", "nifas"] as const : []), "other"];
  const label = { travel: ur ? "Safar" : "Travel", illness: ur ? "Beemari" : "Illness", haiz: ur ? "Ayyam" : "Period", nifas: ur ? "Nifas" : "After birth", other: ur ? "Aur" : "Other" };
  const cur = pick ? log(pick) : undefined;
  return <Card title={ur ? "Ramadan ka calendar" : "Ramadan calendar"}>
    <p className="mb-2 text-[11px] text-muted-foreground">{ur ? "Kisi bhi din ko tap kar ke theek karein." : "Tap any day to set or fix it."}</p>
    <div className="grid grid-cols-6 gap-1.5">{days.map(d => { const l = log(d.date); return <button key={d.date} type="button" onClick={() => setPick(d.date)} aria-label={`${d.day}`} className={`aspect-square rounded-xl text-sm font-bold ${l?.status === "kept" ? "bg-primary text-primary-foreground" : l?.status === "missed" ? (l.reason === "haiz" || l.reason === "nifas" ? "bg-secondary text-muted-foreground" : "bg-warning text-warning-foreground") : "border border-border text-foreground"}`}>{d.day}</button>; })}</div>
    {pick ? <Sheet title={`${days.find(d => d.date === pick)?.day} Ramadan · ${pick}`} onClose={() => setPick(null)}>
      <div className="grid grid-cols-3 gap-2">
        <button type="button" onClick={() => { setLog(pick, { date: pick, status: "kept" }); setPick(null); }} className="rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground">{ur ? "Rakha" : "Kept"}</button>
        <button type="button" onClick={() => setLog(pick, { date: pick, status: "missed", reason: cur?.reason ?? "other" })} className="rounded-xl bg-warning py-3 text-sm font-bold text-warning-foreground">{ur ? "Chhoota" : "Missed"}</button>
        <button type="button" onClick={() => { setLog(pick, null); setPick(null); }} className="rounded-xl border border-border py-3 text-sm font-bold text-foreground">{ur ? "Khaali" : "Clear"}</button>
      </div>
      {cur?.status === "missed" ? <div className="mt-3 flex flex-wrap gap-1.5">{reasons.map(r => <button key={r} type="button" onClick={() => setLog(pick, { ...cur, reason: r })} className={`rounded-full px-3 py-1.5 text-xs font-bold ${cur.reason === r ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{label[r]}</button>)}</div> : null}
      {cur?.status === "missed" ? <p className="mt-2 text-[11px] text-muted-foreground">{ur ? "Is ki Qaza baad mein rakhni hogi." : "This is made up later as Qaza."}</p> : null}
    </Sheet> : null}
  </Card>;
}

/** Qaza ledger by year with explicit choice of which fast was made up. */
export function QazaRozaLedger({ ur }: { ur: boolean }) {
  const { data, update } = useStore();
  const { ex, set } = useExtra();
  const s = qazaSummary(data.roza ?? [], ex);
  const pending = (data.roza ?? []).filter(r => r.status === "missed" && !r.qazaDone).sort((a, b) => a.date.localeCompare(b.date));
  const done = (date: string) => update(st => ({ ...st, roza: (st.roza ?? []).map(r => r.date === date ? { ...r, qazaDone: true } : r) }));
  return <Card title={ur ? "Qaza rozay" : "Qaza fasts"} action={<span className="text-sm font-extrabold text-destructive">{s.total}</span>}>
    {Object.keys(s.byYear).length ? <div className="flex flex-wrap gap-1.5">{Object.entries(s.byYear).map(([y, b]) => <span key={y} className="rounded-full bg-secondary px-3 py-1 text-xs font-bold text-foreground">{y}: {b.owed - b.done}/{b.owed}</span>)}</div> : null}
    {pending.length ? <ul className="mt-3 divide-y divide-border">{pending.map(r => <li key={r.date} className="flex items-center gap-2 py-2 text-sm"><span className="flex-1 text-foreground">{r.date}</span><button type="button" onClick={() => done(r.date)} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-foreground">{ur ? "Qaza rakh li" : "Made up"}</button></li>)}</ul> : null}
    <div className="mt-3 rounded-2xl border border-border p-3">
      <p className="text-xs font-bold text-foreground">{ur ? "Purane saalon ke rozay (andaza)" : "Older years (your count)"}</p>
      <div className="mt-2 flex items-center gap-2">
        <button type="button" aria-label="Less" onClick={() => set(e => ({ ...e, oldOwed: Math.max(e.oldDone, e.oldOwed - 1) }))} className="icon-button"><Minus className="size-4" /></button>
        <span className="min-w-12 text-center text-lg font-extrabold text-foreground">{ex.oldOwed - ex.oldDone}</span>
        <button type="button" aria-label="More" onClick={() => set(e => ({ ...e, oldOwed: e.oldOwed + 1 }))} className="icon-button"><Plus className="size-4" /></button>
        <button type="button" disabled={ex.oldOwed <= ex.oldDone} onClick={() => set(e => ({ ...e, oldDone: e.oldDone + 1 }))} className="ml-auto rounded-full bg-primary px-3 py-1.5 text-xs font-bold text-primary-foreground disabled:opacity-40">{ur ? "Ek rakh li" : "Kept one"}</button>
      </div>
    </div>
    {s.total === 0 ? <p className="mt-2 text-xs text-muted-foreground">{ur ? "Koi Qaza baqi nahin." : "No Qaza owed."}</p> : null}
  </Card>;
}

/** Optional Kaffarah (60 continuous) and Fidya tracking. */
export function KaffarahFidya({ ur }: { ur: boolean }) {
  const { ex, set } = useExtra();
  const [open, setOpen] = useState(!!ex.kaffarahOn || !!ex.fidya);
  const k = kaffarahRun(ex.kaffarah);
  const today = getTodayStr();
  const fid = ex.fidya ?? { days: 0, paid: 0 };
  const rate = ex.fitr?.rate ?? 0;
  return <Card title={ur ? "Kaffara aur Fidya" : "Kaffarah & Fidya"} action={<button type="button" onClick={() => setOpen(o => !o)} className="text-xs font-bold text-primary">{open ? (ur ? "Chhupayein" : "Hide") : (ur ? "Kholein" : "Open")}</button>}>
    {!open ? <p className="text-[11px] text-muted-foreground">{ur ? "Sirf zaroorat ho to istemal karein." : "Only if you need it."}</p> : <>
      <div className="rounded-2xl border border-border p-3">
        <p className="text-xs font-bold text-foreground">{ur ? "Kaffara: 60 lagataar rozay" : "Kaffarah: 60 continuous fasts"}</p>
        <p className="mt-1 text-2xl font-extrabold text-foreground">{k.run}<span className="text-sm text-muted-foreground"> / 60</span></p>
        {k.broken ? <p className="text-[11px] font-bold text-warning">{ur ? "Beech mein naagha hua — ginti dobara shuru hui." : "A day was skipped — the count restarted."}</p> : null}
        <button type="button" aria-pressed={ex.kaffarah.includes(today)} onClick={() => set(e => ({ ...e, kaffarahOn: true, kaffarah: e.kaffarah.includes(today) ? e.kaffarah.filter(d => d !== today) : e.kaffarah.concat(today) }))} className={`mt-2 rounded-full px-3 py-1.5 text-xs font-bold ${ex.kaffarah.includes(today) ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{ur ? "Aaj kaffare ka roza" : "Fasting for kaffarah today"}</button>
      </div>
      <div className="mt-3 rounded-2xl border border-border p-3">
        <p className="text-xs font-bold text-foreground">{ur ? "Fidya (jo roza rakh hi na sake)" : "Fidya (for one who cannot fast at all)"}</p>
        <div className="mt-2 flex items-center gap-2 text-sm">
          <label className="text-[11px] font-semibold text-muted-foreground">{ur ? "Din" : "Days"}<input inputMode="numeric" value={fid.days || ""} onChange={e => set(x => ({ ...x, fidya: { ...fid, days: +e.target.value || 0 } }))} className="mt-1 w-20 rounded-xl border border-border bg-background px-2 py-2 text-foreground" /></label>
          <p className="flex-1 text-right font-bold text-foreground">{rate ? formatRs(fid.days * rate) : (ur ? "Sadqa-e-Fitr ki raqam likhein" : "Set the Fitr rate first")}</p>
        </div>
        <p className="mt-1 text-[10px] text-muted-foreground">{ur ? "Har roze ke badle ek Sadqa-e-Fitr ki miqdaar. Shart kitab mein dekhein." : "One Sadaqa-e-Fitr per fast. Read the conditions in the book."}</p>
      </div>
      <Link to="/bahar/topic/$id" params={{ id: "roza" }} className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary"><BookOpen className="size-3.5" />{ur ? "Bahar-e-Shariat: Roza" : "Bahar-e-Shariat: Fasting"}</Link>
    </>}
  </Card>;
}

/** Nafl fasts with forbidden-day guard and Shawwal six counter. */
export function NaflFasts({ ur }: { ur: boolean }) {
  const { data } = useStore();
  const { ex, set } = useExtra();
  const now = useNow();
  if (!now) return null;
  const off = data.settings.hijriOffset ?? -1;
  const h = toHijri(now, off);
  const today = getTodayStr(now);
  const forbidden = fastForbidden(h);
  const kind = h.month === 10 ? "shawwal" : h.month === 1 && h.day >= 9 && h.day <= 11 ? "ashura" : h.month === 12 && h.day === 9 ? "arafah" : h.day >= 13 && h.day <= 15 ? "beez" : now.getDay() === 1 || now.getDay() === 4 ? "monthu" : "nafl";
  const on = ex.nafl.some(n => n.date === today);
  const six = shawwalCount(ex.nafl, d => toHijri(new Date(d + "T12:00:00"), off), h.year);
  const name: Record<string, string> = { shawwal: ur ? "Shawwal ka roza" : "Shawwal fast", ashura: "Ashura", arafah: ur ? "Yaum-e-Arafa" : "Day of Arafah", beez: "Ayyam-e-Beez", monthu: ur ? "Peer / Jumeraat" : "Monday / Thursday", nafl: ur ? "Nafl roza" : "Voluntary fast" };
  if (h.month === 9) return null;
  return <Card title={ur ? "Nafl rozay" : "Voluntary fasts"}>
    {forbidden ? <p className="text-sm font-bold text-destructive">{ur ? "Aaj roza rakhna jaiz nahin (Eid / Tashreeq)." : "Fasting is not allowed today (Eid / Tashreeq)."}</p>
      : <button type="button" aria-pressed={on} onClick={() => set(e => ({ ...e, nafl: on ? e.nafl.filter(n => n.date !== today) : e.nafl.concat({ date: today, kind }) }))} className={`w-full rounded-xl py-3 text-sm font-bold ${on ? "bg-primary text-primary-foreground" : "border border-border text-foreground"}`}>{on ? "✓ " : ""}{ur ? `Aaj ${name[kind]} rakha` : `Fasting today · ${name[kind]}`}</button>}
    {h.month === 10 ? <p className="mt-2 text-sm text-foreground">{ur ? "Shawwal ke 6:" : "Six of Shawwal:"} <b>{six} / 6</b></p> : null}
    {h.month === 1 && h.day >= 9 && h.day <= 11 ? <p className="mt-2 text-[11px] text-muted-foreground">{ur ? "10 ke saath 9 ya 11 bhi." : "Pair the 10th with the 9th or 11th."}</p> : null}
    <p className="mt-2 text-[11px] text-muted-foreground">{ur ? `Is saal kul nafl: ${ex.nafl.filter(n => n.date.slice(0, 4) === today.slice(0, 4)).length}` : `Voluntary fasts this year: ${ex.nafl.filter(n => n.date.slice(0, 4) === today.slice(0, 4)).length}`}</p>
  </Card>;
}

export function TaraweehCounter({ ur }: { ur: boolean }) {
  const { ex, set } = useExtra();
  const d = getTodayStr(); const n = ex.taraweeh[d] ?? 0;
  const step = (v: number) => set(e => ({ ...e, taraweeh: { ...e.taraweeh, [d]: Math.max(0, Math.min(20, (e.taraweeh[d] ?? 0) + v)) } }));
  return <div className="flex items-center gap-3 rounded-xl border border-border p-3">
    <div className="flex-1"><p className="text-sm font-bold text-foreground">{ur ? "Taraweeh rakatein" : "Taraweeh rakats"}</p><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${n * 5}%` }} /></div></div>
    <button type="button" aria-label="Less" onClick={() => step(-2)} className="icon-button"><Minus className="size-4" /></button>
    <span className="w-12 text-center font-extrabold text-foreground">{n}/20</span>
    <button type="button" aria-label="More" onClick={() => step(2)} className="icon-button"><Plus className="size-4" /></button>
  </div>;
}

const MOMENTS: { title: [string, string]; links: [string, string, string][] }[] = [
  { title: ["Roze se pehle", "Before the fast"], links: [["roza", "Niyyat, chaand dekhna", "Niyyah, moon sighting"], ["suhoor_iftar", "Sehri", "Sehri"]] },
  { title: ["Din mein", "During the day"], links: [["roza", "Kis cheez se roza toot-ta hai", "What breaks the fast"], ["roza_makruhat", "Makroohat", "Disliked acts"]] },
  { title: ["Uzr", "Excuses"], links: [["roza", "Safar, beemari, auraton ke masail", "Travel, illness, women"]] },
  { title: ["Baad mein", "Afterwards"], links: [["roza", "Qaza, Kaffara, Fidya", "Qaza, Kaffarah, Fidya"], ["suhoor_iftar", "Iftar", "Iftar"], ["sadaqa_fitr", "Sadqa-e-Fitr", "Sadaqat al-Fitr"]] },
  { title: ["Aur", "More"], links: [["itikaf", "Aitikaf", "I'tikaf"], ["roza_mannat", "Mannat ke rozay", "Vowed fasts"]] },
];
export function RulingsByMoment({ ur }: { ur: boolean }) {
  return <Card title={ur ? "Masail — waqt ke hisaab se" : "Rulings — by when you need them"}>
    <p className="mb-2 text-[11px] text-muted-foreground">{ur ? "Har link Bahar-e-Shariat ke asal alfaaz kholta hai." : "Each link opens Bahar-e-Shariat in its own words."}</p>
    <div className="space-y-3">{MOMENTS.map(m => <div key={m.title[1]}><p className="text-xs font-bold text-muted-foreground">{ur ? m.title[0] : m.title[1]}</p><div className="mt-1 flex flex-wrap gap-1.5">{m.links.map(([id, u, e]) => <Link key={id + e} to="/bahar/topic/$id" params={{ id }} className="inline-flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs font-bold text-foreground"><BookOpen className="size-3.5 text-primary" />{ur ? u : e}</Link>)}</div></div>)}</div>
  </Card>;
}
