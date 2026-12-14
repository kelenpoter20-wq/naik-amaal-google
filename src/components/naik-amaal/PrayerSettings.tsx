import { useEffect, useState } from "react";
import { searchCities } from "@/lib/naik-amaal/cityDb";
import { MapPin, Search } from "lucide-react";
import { Card } from "./AppShell";
import { OFFICIAL_APP } from "./PrayerTimesCard";
import { cityLoc, usePrayerTimes } from "./usePrayerTimes";
import { useStore } from "@/lib/naik-amaal/store";
import { useLang } from "@/lib/naik-amaal/i18n";
import { fmt, minutesOf, type City, type PrayerKey } from "@/lib/naik-amaal/prayerTimes";

const ADJ: PrayerKey[] = ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"];
const NAME: Record<PrayerKey, string> = { Fajr: "Fajr", Sunrise: "Sunrise", Dhuhr: "Zuhr", Asr: "Asr", Maghrib: "Maghrib", Isha: "Isha" };

export function PrayerSettings() {
  const ur = useLang() === "ur";
  const { data, update } = useStore();
  const { cache, raw, busy, error, load, useMyLocation, setAdjust, resetAdjust } = usePrayerTimes();
  const [q, setQ] = useState("");
  const [list, setList] = useState<City[]>([]);
  useEffect(() => { let on = true; const id = setTimeout(() => { void searchCities(q).then(r => { if (on) setList(r); }); }, 150); return () => { on = false; clearTimeout(id); }; }, [q]);
  const mode = data.settings.mode ?? "auto";
  const offset = data.settings.hijriOffset ?? -1;
  const set = (patch: Partial<typeof data.settings>) => update(s => ({ ...s, settings: { ...s.settings, ...patch } }));
  const nudged = cache ? ADJ.some(k => (cache.adjust[k] ?? 0) !== 0) : false;

  return <>
    <Card title={ur ? "Namaz ke auqaat (Hanafi)" : "Prayer times (Hanafi)"}>
      <div id="prayer" />
      <p className="text-sm font-bold text-foreground">{raw?.loc.label ?? "…"}</p>
      <p className="text-[11px] text-muted-foreground">{ur ? "Karachi University tareeqa: Fajr/Isha 18°, Hanafi Asr, ihtiyati minute. Dawat-e-Islami ki shehar list (1,73,000 shehar, unchai samait). Internet ke baghair." : "Karachi University method: Fajr/Isha 18°, Hanafi Asr, precaution minutes. Dawat-e-Islami city list (173,000 places, with height). Works offline."}</p>
      <div className="mt-3 flex gap-2">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input value={q} onChange={e => setQ(e.target.value)} placeholder={ur ? "Shehar talash karein" : "Search city"} className="w-full rounded-2xl border border-border bg-background py-2 pl-8 pr-3 text-sm text-foreground" />
        </div>
        <button type="button" disabled={busy} onClick={useMyLocation} className="inline-flex items-center gap-1.5 rounded-2xl bg-primary px-3 text-xs font-bold text-primary-foreground disabled:opacity-50"><MapPin className="size-3.5" />GPS</button>
      </div>
      {list.length ? <div className="mt-2 overflow-hidden rounded-2xl border border-border">{list.map(c => <button key={`${c.name}${c.lat}${c.lng}`} type="button" onClick={() => { void load(cityLoc(c)); setQ(""); }} className="block w-full px-3 py-2 text-left text-sm text-foreground hover:bg-secondary">{c.name} <span className="text-xs text-muted-foreground">{c.country}{c.alt ? ` · ${c.alt} m` : ""}</span></button>)}</div> : q.trim().length >= 2 ? <p className="mt-2 text-xs text-muted-foreground">{ur ? "Shehar list mein nahin — GPS istemal karein." : "Not in the list — use GPS instead."}</p> : null}
      {error ? <p className="mt-2 text-xs text-destructive">{error === "denied" ? (ur ? "Location ki ijazat band hai — shehar chunein." : "Location permission is blocked — pick a city instead.") : (ur ? "Location nahin mili — shehar chunein." : "Couldn't get your location — pick a city instead.")}</p> : null}
      {raw && !cache ? <p className="mt-3 rounded-xl bg-destructive/10 p-3 text-xs text-destructive">{ur ? "Is jagah ke auqaat durust nahin ban sake, is liye nahin dikhaye ja rahe. Doosra shehar chunein." : "Times for this place didn't pass the accuracy check, so none are shown. Pick another city."}</p> : null}
      {cache ? <>
        <div className="mt-3 grid grid-cols-2 gap-2">{(["normal", "careful"] as const).map(m => <button key={m} type="button" onClick={() => set({ prayerMargin: m })} className={`rounded-2xl py-2 text-xs font-bold ${(data.settings.prayerMargin ?? "normal") === m ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{m === "normal" ? (ur ? "Aam hifazat" : "Normal margin") : (ur ? "Zyada ehtiyat" : "Extra careful")}</button>)}</div>
        <p className="mt-1 text-[11px] text-muted-foreground">{ur ? "Today par sirf andaza dikhta hai. Durust waqt: " : "Today shows estimates only. Exact times: "}<a href={OFFICIAL_APP} target="_blank" rel="noreferrer" className="font-bold text-primary underline">Prayer Times (Dawat-e-Islami)</a></p>
        <details className="mt-3 rounded-xl bg-secondary/40 p-3 text-xs"><summary className="cursor-pointer font-bold text-foreground">{ur ? "Andazan auqaat (±10 minute)" : "Estimated times (±10 min)"}</summary>
        <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">{(["Fajr", "Sunrise", "Dhuhr", "Asr", "Maghrib", "Isha"] as PrayerKey[]).map(k => <div key={k} className="rounded-xl bg-secondary/50 py-1.5"><p className="text-[10px] font-bold uppercase text-muted-foreground">{NAME[k]}</p><p className="text-sm font-bold text-foreground">{fmt(minutesOf(cache.timings[k], cache.adjust[k] ?? 0))}</p></div>)}</div>
        </details>
        {cache.highLat ? <p className="mt-2 text-[11px] text-warning">{ur ? "Yahan garmiyon mein shafaq poori nahin dhalti — Fajr/Isha raat ke 1/7 hisse se. Masjid ka waqt dekhein." : "Twilight doesn't fully end here in summer — Fajr/Isha use the 1/7-of-night rule. Check your masjid."}</p> : null}
        <details className="mt-3 rounded-xl bg-secondary/40 p-3 text-xs">
          <summary className="cursor-pointer font-bold text-foreground">{ur ? "Apni masjid se milayein" : "Match my masjid"}{nudged ? " •" : ""}</summary>
          <p className="mt-1 text-[11px] text-muted-foreground">{ur ? "Agar masjid ka nizaam-ul-auqaat mukhtalif ho to minute aage peeche karein." : "If your masjid's timetable differs, move minutes to match it."}</p>
          <div className="mt-2 space-y-1.5">{ADJ.map(k => { const a = cache.adjust[k] ?? 0; return <div key={k} className="flex items-center gap-2 text-sm">
            <span className="w-16 font-semibold text-foreground">{NAME[k]}</span>
            <span className="flex-1 text-muted-foreground">{fmt(minutesOf(cache.timings[k], a))}</span>
            <button type="button" onClick={() => setAdjust(k, a - 1)} className="icon-button">−</button>
            <span className="w-10 text-center text-xs font-bold text-foreground">{a > 0 ? `+${a}` : a}m</span>
            <button type="button" onClick={() => setAdjust(k, a + 1)} className="icon-button">+</button>
          </div>; })}</div>
          {nudged ? <button type="button" onClick={resetAdjust} className="mt-2 text-[11px] font-bold text-primary underline">{ur ? "Sab wapas" : "Reset all"}</button> : null}
        </details>
      </> : null}
    </Card>
    <Card title={ur ? "Din / Raat ka rang" : "Day / Night look"}>
      <div className="grid grid-cols-3 gap-2">{(["auto", "light", "dark"] as const).map(m => <button key={m} type="button" onClick={() => set({ mode: m })} className={`rounded-2xl py-2.5 text-xs font-bold ${mode === m ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{({ auto: ur ? "Namaz ke mutabiq" : "By prayer time", light: ur ? "Hamesha roshan" : "Always light", dark: ur ? "Hamesha andhera" : "Always dark" })[m]}</button>)}</div>
      <p className="mt-2 text-[11px] text-muted-foreground">{ur ? "Fajr ke baad roshan, Maghrib ke baad gehra." : "Light after Fajr, dark after Maghrib."}</p>
    </Card>
    <Card title={ur ? "Islami tareekh" : "Islamic date"}>
      <p className="text-xs text-muted-foreground">{ur ? "Pakistan mein chaand ke mutabiq aksar −1 din." : "Pakistan's moon sighting is often −1 day."}</p>
      <div className="mt-2 flex items-center gap-2">{[-2, -1, 0, 1].map(v => <button key={v} type="button" onClick={() => set({ hijriOffset: v })} className={`flex-1 rounded-2xl py-2 text-xs font-bold ${offset === v ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{v > 0 ? `+${v}` : v}</button>)}</div>
    </Card>
  </>;
}
