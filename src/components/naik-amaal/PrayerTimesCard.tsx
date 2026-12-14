import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { Coins, MapPin, MoonStar, ChevronRight, ExternalLink, Info } from "lucide-react";
import { makruhNow, minutesOf, nowIn, type PrayerKey } from "@/lib/naik-amaal/prayerTimes";
import { BAND_TEXT, barSegments, estimate } from "@/lib/naik-amaal/prayerEstimate";
import { effectiveOffset, hijriLabel, isRamadan, islamicDayAt, moonKey, moonPrompt, toHijri } from "@/lib/naik-amaal/hijri";
import { useStore } from "@/lib/naik-amaal/store";
import { useLang } from "@/lib/naik-amaal/i18n";
import { usePrayerTimes } from "./usePrayerTimes";
import { Button } from "@/components/ui/button";

export const OFFICIAL_APP = "https://play.google.com/store/search?q=Prayer%20Times%20Dawat-e-Islami&c=apps";
const nm = (k: PrayerKey) => (k === "Dhuhr" ? "Zuhr" : k);

export function PrayerTimesCard() {
  const { data, update } = useStore();
  const ur = useLang() === "ur";
  const { cache, error, busy, useMyLocation } = usePrayerTimes();
  const [now, setNow] = useState<Date | null>(null);
  const [why, setWhy] = useState(false);
  useEffect(() => {
    setNow(new Date());
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);
  if (!now) return <section className="surface h-32 p-5" />;

  const offset = effectiveOffset(data.settings.hijriOffset, cache?.loc.tz);
  const mins = nowIn(cache?.loc.tz, now).mins;
  const afterMaghrib = cache ? mins >= minutesOf(cache.timings.Maghrib, cache.adjust.Maghrib ?? 0) : false;
  const dayHijri = toHijri(now, offset);
  const hijri = islamicDayAt(now, offset, afterMaghrib);
  const ramadan = isRamadan(hijri) || isRamadan(dayHijri);
  const askMoon = moonPrompt(dayHijri, afterMaghrib, data.settings.moonAnswers);
  const answerMoon = (seen: boolean) =>
    update((s) => ({
      ...s,
      settings: {
        ...s.settings,
        hijriOffset: (s.settings.hijriOffset ?? -1) + (seen ? 1 : 0),
        moonAnswers: { ...(s.settings.moonAnswers ?? {}), [moonKey(dayHijri)]: seen ? "seen" : "not" },
      },
    }));
  const est = cache ? estimate(cache, mins, data.settings.prayerMargin ?? "normal") : null;
  const makruh = cache ? makruhNow(cache, mins) : null;
  const band = est ? BAND_TEXT[est.band][ur ? "ur" : "en"] : "";
  const bar = est ? barSegments(est.safeTotal, est.safeLeft) : null;
  const toneBg = est?.tone === "urgent" ? "bg-destructive" : est?.tone === "close" ? "bg-warning" : "bg-primary";

  let headline = "", sub = "";
  if (est) {
    const sehri = ramadan && est.ends === "Isha";
    if (est.phase === "around") {
      headline = ur ? "Waqt badal raha hai" : "Times are changing now";
      sub = ur ? "Abhi andaza nahin — durust waqt official app mein dekhein." : "Too close to estimate — check the official app.";
    } else if (est.ends) {
      const what = sehri ? "Sehri" : nm(est.ends);
      headline = ur ? `${what} ka waqt ${band} mein khatam` : `${what} ends in ${band}`;
      sub = est.starts ? (ur ? `Phir ${nm(est.starts)}` : `Then ${nm(est.starts)}`) : ur ? "Phir Tulu-e-Aftab" : "Then sunrise";
    } else if (est.starts) {
      headline = ur ? `${nm(est.starts)} ${band} mein` : `${nm(est.starts)} in ${band}`;
      sub = ur ? "Abhi koi farz namaz ka waqt nahin" : "No fard prayer time right now";
    }
  }

  return (
    <section className="surface prayer-panel overflow-hidden p-0">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b border-border/50 px-4 py-3">
        <p className="flex min-w-0 items-center gap-2 text-xs font-bold text-foreground">
          <MoonStar className="size-4 shrink-0 text-warning" />
          <span>{hijriLabel(hijri)}</span>
          {afterMaghrib ? <span className="text-[10px] font-normal text-muted-foreground">{ur ? "(Maghrib ke baad)" : "(from Maghrib)"}</span> : null}
        </p>
        <span className="text-[10px] font-semibold text-muted-foreground">Hanafi</span>
      </div>
      {askMoon ? (
        <div className="mx-4 mt-3 rounded-2xl bg-warning/15 p-3">
          <p className="text-sm font-bold text-foreground">{ur ? "Kya aaj chaand nazar aaya?" : "Was the moon sighted tonight?"}</p>
          <p className="text-[11px] text-muted-foreground">{ur ? "Ruet-e-Hilal ka elan sun kar batayein — tareekh khud theek ho jayegi." : "Answer from the official announcement — the date adjusts itself."}</p>
          <div className="mt-2 flex gap-2">
            <Button size="sm" onClick={() => answerMoon(true)}>{ur ? "Haan, nazar aaya" : "Yes, sighted"}</Button>
            <Button size="sm" variant="secondary" onClick={() => answerMoon(false)}>{ur ? "Nahin" : "No"}</Button>
          </div>
        </div>
      ) : null}
      {cache && est && bar ? (
        <div className="px-5 pt-2 pb-4">
          <Link to="/settings" hash="prayer" className="mb-3 inline-flex max-w-full items-center gap-1.5 text-[11px] text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{cache.loc.label}</span>
            <ChevronRight className="size-3 shrink-0" />
          </Link>
          {est.current ? (
            <p className="text-[11px] font-semibold text-muted-foreground">{ur ? `Abhi ${nm(est.current)} ka waqt` : `${nm(est.current)} time now`}</p>
          ) : null}
          <p className="font-display text-2xl font-bold leading-tight text-foreground">{headline}</p>
          <p className="mt-1 text-xs text-muted-foreground">{sub}</p>
          <div className="mt-4 flex items-center gap-1" aria-label={headline}>
            {bar.map((b, i) => (
              <div key={i} className={`relative overflow-hidden rounded-full bg-secondary/70 ${b.size === "hour" ? "h-4 flex-[2]" : "h-2.5 flex-1 self-center"}`}>
                <div className={`absolute inset-y-0 right-0 rounded-full transition-all duration-700 ${toneBg}`} style={{ width: `${b.fill * 100}%` }} />
              </div>
            ))}
          </div>
          {makruh ? <p className="mt-2 text-[11px] font-bold text-destructive">{ur ? "Makruh waqt — abhi namaz na parhein" : "Makruh time — don't pray now"}</p> : null}
          <div className="mt-3 flex items-center justify-between gap-2">
            <button type="button" onClick={() => setWhy((w) => !w)} className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
              <Info className="size-3.5" />{ur ? "Sirf andaza" : "Estimate only"}
            </button>
            <a href={OFFICIAL_APP} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 rounded-full bg-secondary px-3 py-1.5 text-[11px] font-bold text-foreground">
              {ur ? "Durust waqt" : "Exact time"}<ExternalLink className="size-3" />
            </a>
          </div>
          {why ? (
            <p className="mt-2 rounded-2xl bg-secondary/50 p-3 text-[11px] text-muted-foreground">
              {ur
                ? "Yeh andaza kuch minute aage peeche ho sakta hai. Hifazat ke liye waqt ka khatma pehle aur agli namaz ka aaghaz baad mein dikhaya jata hai. Sehri, Iftar aur Fajr ke liye Dawat-e-Islami ki Prayer Times app ya masjid ka waqt dekhein."
                : "This estimate can be several minutes off. For safety a prayer's end is shown early and the next start late. For Sehri, Iftar and Fajr, use Dawat-e-Islami's Prayer Times app or your masjid."}
            </p>
          ) : null}
        </div>
      ) : (
        <div className="px-5 pt-2 pb-4">
          <p className="text-sm text-foreground">{ur ? "Agli namaz tak andazan waqt dekhein (Hanafi)." : "See roughly how long until the next prayer (Hanafi)."}</p>
          <Button disabled={busy} onClick={useMyLocation} size="sm" className="mt-3 gap-1.5">
            <MapPin className="size-3.5" />
            {busy ? "…" : ur ? "Location istemal karein" : "Use my location"}
          </Button>
          <Link to="/settings" hash="prayer" className="ml-2 text-xs font-bold text-primary">{ur ? "Shehar chunein" : "Pick a city"}</Link>
          {error ? <p className="mt-2 text-xs text-destructive">{ur ? "Location nahin mili — Settings mein shehar chunein." : "Couldn't get your location — pick a city in Settings."}</p> : null}
        </div>
      )}
      <div className="grid grid-cols-2 gap-2 border-t border-border/50 px-3 py-3">
        <Link to="/ramadan" className="flex min-w-0 items-center justify-center gap-2 rounded-2xl bg-secondary/50 px-2 py-2.5 text-[11px] font-semibold text-foreground hover:bg-secondary">
          <MoonStar className="size-4 text-warning" />
          {ramadan ? (ur ? "Ramadan Mubarak — Roza" : "Ramadan — Roza") : "Roza & Ramadan"}
        </Link>
        <Link to="/zakat" className="flex min-w-0 items-center justify-center gap-2 rounded-2xl bg-secondary/50 px-2 py-2.5 text-[11px] font-semibold text-foreground hover:bg-secondary">
          <Coins className="size-4 text-primary" />Zakat
        </Link>
      </div>
    </section>
  );
}
