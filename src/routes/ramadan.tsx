import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Eye, EyeOff, Moon, Pencil } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { FastTimeCard, KaffarahFidya, NaflFasts, QazaRozaLedger, RamadanCalendar, RulingsByMoment, TaraweehCounter } from "@/components/naik-amaal/RozaExtras";
import { FitrCard } from "@/components/naik-amaal/ZakatExtras";
import { fastingFor, isTaakRaat, upcomingEvents } from "@/lib/naik-amaal/fasting";
import { AppShell, Card } from "@/components/naik-amaal/AppShell";
import { ToggleRow } from "@/components/naik-amaal/ToggleRow";
import { usePrayerTimes } from "@/components/naik-amaal/usePrayerTimes";
import { useStore, type RozaLog } from "@/lib/naik-amaal/store";
import { useLang } from "@/lib/naik-amaal/i18n";
import { getTodayStr } from "@/lib/naik-amaal/domain";
import { hijriLabel, isRamadan, toHijri } from "@/lib/naik-amaal/hijri";
import { fmt, minutesOf, nowIn } from "@/lib/naik-amaal/prayerTimes";
import { text, type LocalText } from "@/lib/naik-amaal/extra";
import { VerifiedReadingLinks } from "@/components/naik-amaal/VerifiedReadingLinks";

const title = "Ramadan & Roza — Naik Amaal";
const description = "Count your rozay, track Qaza, see Sehri and Iftar times and the Hanafi rules of what breaks a fast.";

export const Route = createFileRoute("/ramadan")({
  head: () => ({ meta: [
    { title }, { name: "description", content: description },
    { property: "og:title", content: title }, { property: "og:description", content: description },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
  ] }),
  component: RamadanPage,
});

const CHECKLIST: { id: string; label: LocalText }[] = [
  { id: "rm-sehri", label: { en: "Ate Sehri (it is Sunnah and has barakah)", ur: "Sehri ki (Sunnat aur barakat)" } },
  { id: "rm-iftar-dua", label: { en: "Read the Iftar dua", ur: "Iftar ki dua parhi" } },
  { id: "rm-sadaqah", label: { en: "Gave sadaqah / fed someone at iftar", ur: "Sadqa diya / kisi ko iftar karwaya" } },
];

const SEHRI_SUNNAH: { t: LocalText; ref: string }[] = [
  { t: { en: "Eat Sehri even if only a sip of water — there is barakah in it", ur: "Sehri zaroor karein, chahe ek ghoont paani — is mein barakat hai" }, ref: "Sahih al-Bukhari 1923" },
  { t: { en: "Delay Sehri close to its end (but stop before Fajr begins)", ur: "Sehri der se, aakhri waqt ke qareeb (Fajr se pehle ruk jayein)" }, ref: "Faizan-e-Ramazan" },
  { t: { en: "Dates are the best Sehri for a believer", ur: "Momin ki behtareen Sehri khajoor hai" }, ref: "Sunan Abi Dawud 2345" },
  { t: { en: "Open quickly at sunset, with dates or water, before Maghrib salah", ur: "Suraj doobte hi jaldi iftar, khajoor ya paani se, namaz se pehle" }, ref: "Sahih al-Bukhari 1957 · Abu Dawud 2356" },
  { t: { en: "Make dua before iftar — it is not rejected", ur: "Iftar se pehle dua — radd nahin hoti" }, ref: "Sunan Ibn Majah 1753" },
  { t: { en: "Feed a fasting person — you get his reward too", ur: "Roze-daar ko iftar karwayein — us jitna sawaab" }, ref: "Sunan at-Tirmidhi 807" },
];
const DUAS = [
  { title: { en: "Niyyah of the fast", ur: "Roze ki niyyat" }, ar: "وَبِصَوْمِ غَدٍ نَّوَيْتُ مِنْ شَهْرِ رَمَضَانَ", tr: { en: "I intend to fast tomorrow in the month of Ramadan.", ur: "Main ne kal ke Ramadan ke roze ki niyyat ki." }, ref: "Faizan-e-Ramazan" },
  { title: { en: "Dua at Iftar", ur: "Iftar ki dua" }, ar: "اَللّٰهُمَّ لَكَ صُمْتُ وَبِكَ اٰمَنْتُ وَعَلَيْكَ تَوَكَّلْتُ وَعَلٰى رِزْقِكَ اَفْطَرْتُ", tr: { en: "O Allah, for You I fasted, in You I believe, on You I rely, and with Your provision I break my fast.", ur: "Aye Allah! Main ne tere liye roza rakha, tujh par imaan laaya, tujh par bharosa kiya aur tere rizq se iftar kiya." }, ref: "Abu Dawud 2358 · Faizan-e-Ramazan" },
  { title: { en: "After iftar", ur: "Iftar ke baad" }, ar: "ذَهَبَ الظَّمَاُ وَابْتَلَّتِ الْعُرُوْقُ وَثَبَتَ الْاَجْرُ اِنْ شَآءَ اللّٰهُ", tr: { en: "Thirst is gone, the veins are moistened, and the reward is certain, if Allah wills.", ur: "Pyaas chali gayi, ragein tar ho gayin aur ajr saabit ho gaya, in sha Allah." }, ref: "Sunan Abi Dawud 2357" },
  { title: { en: "Shab-e-Qadr dua", ur: "Shab-e-Qadr ki dua" }, ar: "اَللّٰهُمَّ اِنَّكَ عَفُوٌّ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّيْ", tr: { en: "O Allah, You are Pardoning and love to pardon, so pardon me.", ur: "Aye Allah! Tu maaf karne wala hai, maafi ko pasand karta hai, mujhe maaf farma." }, ref: "Sunan at-Tirmidhi 3513" },
];

function RamadanPage() {
  const { data, update, profile } = useStore();
  const ur = useLang() === "ur";
  const { cache } = usePrayerTimes();
  const [now, setNow] = useState<Date | null>(null);
  const [editing, setEditing] = useState(false);
  useEffect(() => setNow(new Date()), []);
  const date = getTodayStr();
  const hijri = now ? toHijri(now, data.settings.hijriOffset ?? -1) : null;
  const active = hijri ? isRamadan(hijri) : false;
  const hidden = new Set(data.settings.hiddenItems ?? []);
  const roza = data.roza ?? [];
  const todayLog = roza.find(r => r.date === date);
  const kept = roza.filter(r => r.status === "kept").length;
  const missed = roza.filter(r => r.status === "missed");
  const owed = missed.filter(r => !r.qazaDone).length;

  const setRoza = (log: RozaLog | null) => update(s => ({ ...s, roza: (s.roza ?? []).filter(r => r.date !== date).concat(log ? [log] : []) }));
  const toggleCheck = (id: string) => update(s => {
    const on = (s.ramadan_logs ?? []).some(x => x.date === date && x.id === id);
    return { ...s, ramadan_logs: on ? s.ramadan_logs.filter(x => !(x.date === date && x.id === id)) : (s.ramadan_logs ?? []).concat({ date, id }) };
  });
  const toggleHidden = (id: string) => update(s => { const h = new Set(s.settings.hiddenItems ?? []); if (h.has(id)) h.delete(id); else h.add(id); return { ...s, settings: { ...s.settings, hiddenItems: [...h] } }; });
  const lang = ur ? "ur" : "en";
  const fastToday = hijri && now ? fastingFor(hijri, now.getDay()) : [];
  const events = hijri ? upcomingEvents(hijri) : [];
  const afterMaghrib = !!(cache && now && nowIn(cache.loc.tz, now).mins >= minutesOf(cache.timings.Maghrib, cache.adjust.Maghrib ?? 0));
  const taak = hijri ? isTaakRaat(hijri, afterMaghrib) : null;
  const itikafToday = (data.ramadan_logs ?? []).some(x => x.date === date && x.id === "rm-itikaf");
  const itikafDays = (data.ramadan_logs ?? []).filter(x => x.id === "rm-itikaf").length;
  const shiftHijri = (v: number) => update(s => ({ ...s, settings: { ...s.settings, hijriOffset: (s.settings.hijriOffset ?? -1) + v } }));
  const startRamadanToday = () => { if (!now) return; const target = [-3, -2, -1, 0, 1, 2, 3].find(o => { const h = toHijri(now, o); return h.month === 9 && h.day === 1; }); if (target !== undefined) update(s => ({ ...s, settings: { ...s.settings, hijriOffset: target } })); };

  return (
    <AppShell title={ur ? "Ramadan & Roza" : "Ramadan & Roza"} subtitle={hijri ? hijriLabel(hijri) + (active ? "" : ur ? " · abhi Ramadan nahin (preview)" : " · not Ramadan yet (preview)") : ""}>
      <div className="flex flex-wrap gap-2">
        {([["roza", ur ? "Roza ke masail" : "Fasting rulings"], ["roza_makruhat", ur ? "Makroohat" : "Makruh in fasting"], ["suhoor_iftar", ur ? "Sehri / Iftar" : "Sehri & Iftar"], ["itikaf", ur ? "Aitikaf" : "I'tikaf"], ["taraweeh", "Taraweeh"], ["sadaqa_fitr", ur ? "Sadaqa-e-Fitr" : "Sadaqat-ul-Fitr"]] as const).map(([t, l]) => (
          <Link key={t} to="/bahar/topic/$id" params={{ id: t }} className="rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-foreground">📖 {l}</Link>
        ))}
      </div>
      {taak ? <section className="surface border-2 border-warning p-4" style={{ backgroundImage: "var(--gradient-header)" }}>
        <p className="flex items-center gap-2 font-display text-lg font-extrabold text-foreground"><Moon className="size-5 text-warning" />{ur ? `Aaj ${taak}vi taak raat hai` : `Tonight is the ${taak}th odd night`}</p>
        <p className="mt-1 text-sm leading-relaxed text-foreground">{ur ? "Ho sakta hai aaj Shab-e-Qadr ho — hazaar mahinon se behtar. Phone, film, gaane aur gunah chhor kar sirf Allah ki ibadat: nawafil, tilawat, Durood, tauba." : "This could be Laylat-ul-Qadr — better than a thousand months. Leave the phone, films, songs and sins; spend it in nafl, Quran, Durood and tawbah."}</p>
        <p className="mt-1 text-[10px] text-muted-foreground">Qur'an 97:3 · Sahih al-Bukhari 2017</p>
      </section> : null}

      {hijri ? <Card title={ur ? "Aaj ka roza" : "Fasting today"} action={<span className="text-xs font-bold text-muted-foreground">{hijriLabel(hijri)}</span>}>
        <VerifiedReadingLinks topics={["roza_mannat", "roza"]} ur={ur} />
        {events.length ? <div className="mt-3 space-y-1.5">{events.map(e => <div key={e.label.en} className="rounded-2xl border border-primary/30 p-2.5"><p className="text-xs font-bold text-primary">{e.inDays === 0 ? (ur ? "Aaj" : "Today") : ur ? `${e.inDays} din baad` : `In ${e.inDays} days`} · {text(e.label, lang)}</p></div>)}</div> : null}
        <div className="mt-3 rounded-xl bg-secondary/50 p-3">
          <p className="text-xs font-bold text-foreground">{ur ? "Chaand ka elaan (Ruet-e-Hilal Committee)" : "Moon sighting (Ruet-e-Hilal Committee)"}</p>
          <p className="mt-0.5 text-[11px] text-muted-foreground">{ur ? "Agar app ki tareekh elaan se mukhtalif ho to theek karein:" : "If the date differs from the official announcement, adjust it:"}</p>
          <div className="mt-2 grid grid-cols-3 gap-1.5">{[-1, 0, 1].map(v => <button key={v} type="button" onClick={() => shiftHijri(v)} className="rounded-2xl bg-card py-2 text-xs font-bold text-foreground">{v === 0 ? (ur ? "Theek hai" : "Correct") : v < 0 ? (ur ? "Ek din peeche" : "1 day back") : (ur ? "Ek din aage" : "1 day ahead")}</button>)}</div>
          {!active ? <button type="button" onClick={startRamadanToday} className="mt-2 w-full rounded-2xl bg-primary py-2.5 text-xs font-bold text-primary-foreground">{ur ? "Chaand nazar aa gaya — aaj 1 Ramadan" : "Moon sighted — today is 1 Ramadan"}</button> : null}
        </div>
      </Card> : null}

      <FastTimeCard cache={cache} ur={ur} ramadanDay={active && hijri ? hijri.day : null} />
      <Card title={ur ? "Roza counter" : "Roza counter"}>
        <div className="grid grid-cols-3 gap-2 text-center">
          <Stat label={ur ? "Rakhe" : "Kept"} value={kept} tone="text-primary" />
          <Stat label={ur ? "Chhoote" : "Missed"} value={missed.length} tone="text-warning" />
          <Stat label={ur ? "Qaza baqi" : "Qaza owed"} value={owed} tone="text-destructive" />
        </div>
        <p className="mt-4 text-xs font-semibold text-muted-foreground">{ur ? "Aaj ka roza" : "Today's roza"}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <button type="button" onClick={() => setRoza(todayLog?.status === "kept" ? null : { date, status: "kept" })} className={`rounded-xl py-3 text-sm font-bold ${todayLog?.status === "kept" ? "bg-primary text-primary-foreground" : "border border-border text-foreground"}`}>{ur ? "Roza rakha ✓" : "Fasting ✓"}</button>
          <button type="button" onClick={() => setRoza(todayLog?.status === "missed" ? null : { date, status: "missed", reason: "other" })} className={`rounded-xl py-3 text-sm font-bold ${todayLog?.status === "missed" ? "bg-warning text-warning-foreground" : "border border-border text-foreground"}`}>{ur ? "Nahin rakha" : "Not fasting"}</button>
        </div>
        {todayLog?.status === "missed" ? <div className="mt-2 flex flex-wrap gap-1.5">
          {(["travel", "illness", ...(profile.preset === "women" ? ["haiz", "nifas"] : []), "other"] as NonNullable<RozaLog["reason"]>[]).map(r => <button key={r} type="button" onClick={() => setRoza({ ...todayLog, reason: r })} className={`rounded-full px-3 py-1 text-xs font-bold ${todayLog.reason === r ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{({ travel: ur ? "Safar" : "Travel", illness: ur ? "Beemari" : "Illness", haiz: ur ? "Ayyam (Haiz)" : "Period", nifas: ur ? "Nifas" : "After birth", other: ur ? "Aur" : "Other" })[r]}</button>)}
        </div> : null}
      </Card>

      <RamadanCalendar ur={ur} women={profile.preset === "women"} />
      <QazaRozaLedger ur={ur} />
      <NaflFasts ur={ur} />
      <KaffarahFidya ur={ur} />
      <FitrCard ur={ur} />
      <Card title={ur ? "Tilawat aur Aitikaf" : "Quran & I'tikaf"}>
        <Link to="/quran" className="flex items-center gap-3 rounded-xl bg-primary px-4 py-3 text-primary-foreground"><BookOpen className="size-5" /><span className="flex-1 text-sm font-bold">{ur ? "Aaj ka Quran parhein" : "Read today's Quran"}</span><span className="text-xs">→</span></Link>
        <p className="mt-1 text-[11px] text-muted-foreground">{ur ? "Tilawat wahan log hoti hai — dobara yahan poochne ki zaroorat nahin." : "Tilawat is logged there — no need to tick it twice."}</p>
        <div className="mt-3 flex items-center gap-3 rounded-xl border border-border p-3">
          <div className="flex-1"><p className="text-sm font-bold text-foreground">{ur ? "Aaj Aitikaf mein hoon" : "In I'tikaf today"}</p><p className="text-[11px] text-muted-foreground">{ur ? `Kul ${itikafDays} din · Sunnat aitikaf: 20 Ramadan ghuroob se pehle se Eid ka chaand` : `${itikafDays} days total · Sunnah i'tikaf: before sunset on the 20th until the Eid moon`}</p></div>
          <button type="button" aria-pressed={itikafToday} onClick={() => toggleCheck("rm-itikaf")} className={`rounded-full px-4 py-2 text-xs font-bold ${itikafToday ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{itikafToday ? "✓" : ur ? "Haan" : "Yes"}</button>
        </div>
        {active ? <div className="mt-3"><TaraweehCounter ur={ur} /></div> : null}
      </Card>

      <Card title={ur ? "Aaj ke Ramadan amaal" : "Today's Ramadan deeds"} action={<button type="button" aria-label="Edit" onClick={() => setEditing(e => !e)} className={`icon-button ${editing ? "!bg-primary !text-primary-foreground" : ""}`}><Pencil className="size-3.5" /></button>}>
        <div className="space-y-2">{CHECKLIST.filter(c => editing || !hidden.has(c.id)).map(c => editing
          ? <div key={c.id} className={`flex items-center gap-2 rounded-2xl border border-border p-2.5 text-sm ${hidden.has(c.id) ? "opacity-50" : ""}`}><span className="flex-1 text-foreground">{text(c.label, ur ? "ur" : "en")}</span><button type="button" onClick={() => toggleHidden(c.id)} className="icon-button" aria-label="Hide">{hidden.has(c.id) ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button></div>
          : <ToggleRow key={c.id} label={text(c.label, ur ? "ur" : "en")} checked={(data.ramadan_logs ?? []).some(x => x.date === date && x.id === c.id)} onToggle={() => toggleCheck(c.id)} />)}</div>
      </Card>

      <RulingsByMoment ur={ur} />
    </AppShell>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone: string }) {
  return <div className="rounded-xl bg-secondary/50 p-3"><p className={`font-display text-3xl font-extrabold ${tone}`}>{value}</p><p className="text-[11px] font-semibold text-muted-foreground">{label}</p></div>;
}
