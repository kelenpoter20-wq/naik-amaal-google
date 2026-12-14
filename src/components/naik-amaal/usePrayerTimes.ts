import { useCallback, useEffect, useState } from "react";
import { CITIES, localTimings, nowIn, readCache, writeCache, type City, type PrayerCache, type PrayerKey, type PrayerLoc } from "@/lib/naik-amaal/prayerTimes";
import { offlineElevation } from "@/lib/naik-amaal/elevation";
import { nearestCity } from "@/lib/naik-amaal/cityDb";

const emit = (c: PrayerCache) => { writeCache(c); window.dispatchEvent(new Event("prayer-times")); };

/** Recompute for the location's current day (no internet needed). Invalid results clear the timings. */
function recompute(c: PrayerCache): PrayerCache {
  if (c.loc.lat === undefined || c.loc.lng === undefined) return c;
  const r = localTimings({ ...c.loc, lat: c.loc.lat, lng: c.loc.lng }, new Date(), c);
  if (!r.ok) return { ...c, date: "invalid" };
  return { ...c, date: r.dayKey, timings: r.timings, sehri: r.sehri, highLat: r.highLat };
}
const fresh = (loc: PrayerLoc, prev: PrayerCache | null): PrayerCache =>
  ({ loc, date: "", timings: {} as PrayerCache["timings"], adjust: prev?.loc.label === loc.label ? prev.adjust : {}, ihtiyat: true, useHeight: true });
const KARACHI = CITIES[0]!;
export const cityLoc = (c: City): PrayerLoc & { alt?: number } => ({ lat: c.lat, lng: c.lng, tz: c.tz, city: c.name, country: c.country, label: `${c.name}, ${c.country}`, ...(c.alt !== undefined ? { alt: c.alt } : {}) });

/** Shared prayer times: calculated on the phone in the location's own time zone. Pakistan (Karachi) by default. */
export function usePrayerTimes() {
  const [cache, setCache] = useState<PrayerCache | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const save = useCallback((c: PrayerCache) => { emit(c); setCache(c); }, []);

  const load = useCallback(async (input: PrayerLoc & { alt?: number }) => {
    setBusy(true); setError(null);
    const { alt, ...loc } = input;
    // Dawat-e-Islami city list: exact height for a picked city; for GPS, the nearest listed town within 15 km.
    if (alt !== undefined) { save(recompute({ ...fresh(loc, readCache()), elevation: alt, elevationSource: "city" })); setBusy(false); return; }
    const base = fresh(loc, readCache());
    let next = recompute(base);
    save(next);
    const near = await nearestCity(loc.lat!, loc.lng!).catch(() => null);
    if (near && near.km <= 15) {
      save(recompute({ ...(readCache() ?? next), loc: { ...loc, label: `${near.name}, ${near.country} (GPS)` }, elevation: near.alt ?? 0, elevationSource: "city" }));
      setBusy(false); return;
    }
    const e = await offlineElevation(loc.lat!, loc.lng!);
    if (e !== null) { next = recompute({ ...(readCache() ?? next), elevation: e, elevationSource: "map" }); save(next); }
    setBusy(false);
  }, [save]);

  useEffect(() => {
    const c = readCache();
    if (!c) void load(cityLoc(KARACHI));
    else if (c.date !== nowIn(c.loc.tz).key) save(recompute(c));
    else setCache(c);
    const on = () => setCache(readCache());
    window.addEventListener("prayer-times", on);
    // roll over at the location's midnight
    const t = setInterval(() => { const cur = readCache(); if (cur && cur.date !== nowIn(cur.loc.tz).key) save(recompute(cur)); }, 60_000);
    return () => { window.removeEventListener("prayer-times", on); clearInterval(t); };
  }, [save, load]);

  const useMyLocation = () => {
    if (!navigator.geolocation) { setError("no-geo"); return; }
    setBusy(true);
    navigator.geolocation.getCurrentPosition(
      (p) => void load({ lat: +p.coords.latitude.toFixed(4), lng: +p.coords.longitude.toFixed(4), accuracy: Math.round(p.coords.accuracy), tz: Intl.DateTimeFormat().resolvedOptions().timeZone, label: "My location (GPS)" }),
      (e) => { setBusy(false); setError(e.code === 1 ? "denied" : "unavailable"); },
      { enableHighAccuracy: false, timeout: 20000, maximumAge: 600000 },
    );
  };
  const setAdjust = (k: PrayerKey, mins: number) => { if (cache) save({ ...cache, adjust: { ...cache.adjust, [k]: Math.max(-30, Math.min(30, mins)) } }); };
  const resetAdjust = () => { if (cache) save({ ...cache, adjust: {} }); };
  const valid = !!cache && cache.date !== "invalid" && !!cache.timings.Fajr;
  // Consumers only ever see checked times; Settings can still read the location via `raw`.
  return { cache: valid ? cache : null, raw: cache, error, busy, load, useMyLocation, setAdjust, resetAdjust, valid };
}
