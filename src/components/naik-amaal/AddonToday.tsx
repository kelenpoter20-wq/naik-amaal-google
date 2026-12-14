import { monthReadingOpen } from "@/lib/naik-amaal/todayFocus";
import { useState } from "react";
import {
  BookMarked,
  BookOpen,
  Info,
  Moon,
  Sun,
  HeartHandshake,
  ExternalLink,
  Sparkles,
} from "lucide-react";
import { Link } from "@tanstack/react-router";
import { ADDONS, SIMPLE_ADDONS } from "@/lib/naik-amaal/addons";
import { ADDON_TOPICS } from "@/lib/naik-amaal/bahar";
import { Card } from "./AppShell";
import { GuideSheet } from "./GuideSheet";
import { usePrayerTimes } from "./usePrayerTimes";
import { useStore, type MuhasabaEntry } from "@/lib/naik-amaal/store";
import { addonOn, LIBRARY_URL, SADAQAH_IDEAS, type AddonId } from "@/lib/naik-amaal/addons";
import { DEFAULT_SLEEP, naflWindows, planTahajjud, tahajjudIcs } from "@/lib/naik-amaal/tahajjud";
import { fmt, minutesOf } from "@/lib/naik-amaal/prayerTimes";
import { recommend } from "@/lib/naik-amaal/library";
import { toHijri, HIJRI_MONTHS } from "@/lib/naik-amaal/hijri";
import { getTodayStr, parseDate } from "@/lib/naik-amaal/domain";

/** Today's enabled add-ons + reading for the current Hijri month. */
export function AddonToday({ compact = false }: { compact?: boolean }) {
  const { data, ready, lang, update } = useStore();
  const ur = lang === "ur";
  const { cache } = usePrayerTimes();
  const [guide, setGuide] = useState<AddonId | null>(null);
  if (!ready) return null;
  const date = getTodayStr();
  const on = (id: AddonId) => addonOn(data.addons, id);
  const entry: MuhasabaEntry = data.muhasaba.find((m) => m.date === date) ?? { date };
  const patch = (p: Partial<MuhasabaEntry>) =>
    update((s) => ({
      ...s,
      muhasaba: s.muhasaba
        .filter((m) => m.date !== date)
        .concat({ ...(s.muhasaba.find((m) => m.date === date) ?? { date }), ...p }),
    }));
  const m = (k: "Fajr" | "Sunrise" | "Dhuhr" | "Maghrib" | "Isha") =>
    cache ? minutesOf(cache.timings[k], cache.adjust[k] ?? 0) : null;
  const hijri = toHijri(new Date(), data.settings.hijriOffset ?? -1);
  const situations = data.care_people.map((p) => (p.kind === "sick" ? "sick" : "death"));
  const reading = recommend(hijri.month, data.addons, situations);
  const idea = SADAQAH_IDEAS[parseDate(date).getDate() % SADAQAH_IDEAS.length]!;
  const Row = ({
    id,
    icon,
    title,
    children,
  }: {
    id: AddonId;
    icon: React.ReactNode;
    title: string;
    children: React.ReactNode;
  }) => (
    <div className="rounded-xl border border-border p-3">
      <div className="mb-1 flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-bold text-foreground">
          {icon}
          {title}
        </p>
        <button
          type="button"
          aria-label="Details"
          onClick={() => setGuide(id)}
          className="p-1 text-primary"
        >
          <Info className="size-4" />
        </button>
      </div>
      {children}
    </div>
  );
  const done = (key: "tahajjud" | "ishraq" | "chasht" | "sadaqah", label: string) => (
    <button
      type="button"
      onClick={() => patch({ [key]: !entry[key] })}
      className={`mt-2 rounded-full px-3 py-1.5 text-xs font-bold ${entry[key] ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}
    >
      {entry[key] ? "✓ " : ""}
      {label}
    </button>
  );

  const fajr = m("Fajr"),
    maghrib = m("Maghrib"),
    isha = m("Isha"),
    sunrise = m("Sunrise"),
    dhuhr = m("Dhuhr");
  const plan =
    fajr != null && maghrib != null && isha != null
      ? planTahajjud(data.sleep_profile ?? DEFAULT_SLEEP, { fajr, maghrib, isha })
      : null;
  const nafl = sunrise != null && dhuhr != null ? naflWindows({ sunrise, dhuhr }) : null;
  const downloadIcs = (alarm: number) => {
    const blob = new Blob([tahajjudIcs(alarm, date, "Tahajjud")], { type: "text/calendar" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "tahajjud.ics";
    a.click();
  };
  const careShown = (on("sick") || on("janazah")) && data.care_people.length > 0;
  const simple = SIMPLE_ADDONS.filter(on);
  const anyAddon =
    on("tahajjud") || on("ishraq") || on("sadaqah") || careShown || simple.length > 0;
  const toggleExtra = (id: string) =>
    patch({
      extras: (entry.extras ?? []).includes(id)
        ? (entry.extras ?? []).filter((x) => x !== id)
        : (entry.extras ?? []).concat(id),
    });

  return (
    <>
      {anyAddon ? (
        <Card title={ur ? "Aaj ke izafi aamal" : "Today's add-ons"}>
          <div className="space-y-2">
            {on("tahajjud") ? (
              <Row id="tahajjud" icon={<Moon className="size-4 text-primary" />} title="Tahajjud">
                {!plan ? (
                  <p className="text-xs text-muted-foreground">
                    {ur
                      ? "Settings mein namaz ke auqaat set karein."
                      : "Set prayer times in Settings first."}
                  </p>
                ) : plan.ok ? (
                  <>
                    <p className="text-xs text-muted-foreground">
                      {ur ? "Alarm" : "Alarm"} <b className="text-foreground">{fmt(plan.alarm)}</b>{" "}
                      · {ur ? "namaz" : "pray"} {fmt(plan.prayAt)} · {ur ? "Fajr" : "Fajr"}{" "}
                      {fmt(plan.fajr)}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground">
                      {plan.note === "last_third"
                        ? ur
                          ? "Raat ke aakhri tihai mein — behtareen waqt."
                          : "Inside the last third of the night — the best time."
                        : plan.note === "after_first_sleep"
                          ? ur
                            ? "Pehli neend ke baad — aap ke routine ke mutabiq."
                            : "After your first sleep — fits your routine."
                          : ur
                            ? "Fajr se thora pehle — chhota magar mumkin."
                            : "Shortly before Fajr — small but doable."}
                    </p>
                    <button
                      type="button"
                      onClick={() => downloadIcs(plan.alarm)}
                      className="mt-2 mr-2 rounded-full border border-border px-3 py-1.5 text-xs font-bold text-foreground"
                    >
                      {ur ? "Calendar reminder" : "Add calendar reminder"}
                    </button>
                  </>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {plan.reason === "no_night_sleep"
                      ? ur
                        ? "Isha ke baad neend nahin — Settings mein neend ka waqt likhein."
                        : "No sleep after Isha — add your sleep in Settings."
                      : ur
                        ? "Waqt tang hai — Isha ke baad Witr ke saath 2 nafl parh lein."
                        : "Too tight — pray 2 nafl with Witr after Isha instead."}
                  </p>
                )}
                {done("tahajjud", ur ? "Parh li" : "Prayed")}
              </Row>
            ) : null}
            {on("ishraq") ? (
              <Row
                id="ishraq"
                icon={<Sun className="size-4 text-warning" />}
                title={ur ? "Ishraq / Chasht" : "Ishraq / Chasht"}
              >
                {nafl ? (
                  <p className="text-xs text-muted-foreground">
                    Ishraq {fmt(nafl.ishraq.start)}–{fmt(nafl.ishraq.end)} · Chasht{" "}
                    {fmt(nafl.chasht.start)}–{fmt(nafl.chasht.end)} ({ur ? "behtar" : "best"} ~
                    {fmt(nafl.chasht.best)})
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    {ur ? "Auqaat set karein." : "Set prayer times first."}
                  </p>
                )}
                <div className="flex gap-2">
                  {done("ishraq", "Ishraq")}
                  {done("chasht", "Chasht")}
                </div>
              </Row>
            ) : null}
            {on("sadaqah") ? (
              <Row
                id="sadaqah"
                icon={<HeartHandshake className="size-4 text-primary" />}
                title={ur ? "Aaj ka sadaqah" : "Today's sadaqah idea"}
              >
                <p className="text-sm text-foreground">{ur ? idea.ur : idea.en}</p>
                {done("sadaqah", ur ? "Kar liya" : "Done")}
              </Row>
            ) : null}
            {simple.map((id) => {
              const a = ADDONS.find((x) => x.id === id)!;
              const isDone = (entry.extras ?? []).includes(id);
              const topic = ADDON_TOPICS[id]?.[0];
              return (
                <div
                  key={id}
                  className="flex items-center gap-2 rounded-xl border border-border p-3"
                >
                  <Sparkles className="size-4 shrink-0 text-primary" />
                  <div className="flex-1">
                    <p className="text-sm font-bold text-foreground">
                      {ur ? a.title.ur : a.title.en}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {ur ? a.hint.ur : a.hint.en}
                    </p>
                  </div>
                  {topic ? (
                    <Link
                      to="/bahar/topic/$id"
                      params={{ id: topic }}
                      aria-label={ur ? "Masail" : "Rulings"}
                      className="p-1 text-primary"
                    >
                      <BookOpen className="size-4" />
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => toggleExtra(id)}
                    className={`rounded-full px-3 py-1.5 text-xs font-bold ${isDone ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}
                  >
                    {isDone ? "✓ " : ""}
                    {ur ? "Kar liya" : "Done"}
                  </button>
                </div>
              );
            })}
            {careShown ? (
              <Row
                id={data.care_people.some((p) => p.kind === "sick") ? "sick" : "janazah"}
                icon={<HeartHandshake className="size-4 text-primary" />}
                title={ur ? "Yaad rakhein" : "Remember today"}
              >
                <ul className="space-y-1 text-xs text-foreground">
                  {data.care_people.map((p) => (
                    <li key={p.id}>
                      • {p.name} —{" "}
                      {p.kind === "sick"
                        ? ur
                          ? "dua / khairiyat"
                          : "dua or a check-in call"
                        : ur
                          ? "Fatiha / Isal-e-Sawab"
                          : "Fatiha / Isal-e-Sawab"}
                    </li>
                  ))}
                </ul>
              </Row>
            ) : null}
          </div>
        </Card>
      ) : null}

      {reading.length ? (
        <details
          open={!compact || monthReadingOpen(hijri.day) ? true : undefined}
          className={compact ? "today-disclosure" : "contents"}
        >
          {compact ? (
            <summary className="cursor-pointer py-3 text-xs font-semibold text-muted-foreground">
              {ur ? "Is mahine parhein" : "Read this month"} · {HIJRI_MONTHS[hijri.month - 1]}
            </summary>
          ) : null}
          <Card
            title={`${ur ? "Is mahine parhein" : "Read this month"} · ${HIJRI_MONTHS[hijri.month - 1]}`}
          >
            <div className="space-y-2">
              {reading.map((r) => (
                <a
                  key={r.id}
                  href={r.url ?? LIBRARY_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-3 rounded-xl border border-border p-3 hover:bg-secondary"
                >
                  <BookMarked className="mt-0.5 size-4 shrink-0 text-primary" />
                  <span className="flex-1">
                    <span className="block text-sm font-bold text-foreground">
                      {ur ? r.title.ur : r.title.en}
                    </span>
                    <span className="block text-[11px] text-muted-foreground">
                      {r.book}
                      {r.section ? ` — ${r.section}` : ""}
                      {r.verified
                        ? ""
                        : ur
                          ? " · hawala tasdeeq-talab"
                          : " · reference to be verified"}
                    </span>
                  </span>
                  <ExternalLink className="size-3.5 text-muted-foreground" />
                </a>
              ))}
            </div>
          </Card>
        </details>
      ) : null}
      {guide ? <GuideSheet id={guide} onClose={() => setGuide(null)} /> : null}
    </>
  );
}
