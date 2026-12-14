import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { SourceNote, UnitCard, UnitList, useBaharIndex, useBaharPrefs } from "@/components/naik-amaal/BaharUi";
import { useStore } from "@/lib/naik-amaal/store";
import { loadTopic, topicVisible, type BaharTopicData, type BaharUnit } from "@/lib/naik-amaal/bahar";
import { FatawaTab, RasailTab } from "@/components/naik-amaal/FatawaUi";
import { loadFatawaTopic, type FatawaTopic } from "@/lib/naik-amaal/fatawa";
import { MiratTab } from "@/components/naik-amaal/MiratUi";
import { hiddenBaharIds, loadMiratTopic, type MiratTopic } from "@/lib/naik-amaal/mirat";
import { EasyTab } from "@/components/naik-amaal/EasyUi";
import { easyVisible, loadEasyLinks, loadEasyTopic, type EasyTopic } from "@/lib/naik-amaal/easyNamaz";
import { GUIDES, hadithGroups, keyRulings, masailStages, masailUnits, slicePiece, type GuideStep } from "@/lib/naik-amaal/baharGuides";
import { ReadingArea, ReadingGroup, ReadingItem, ReadingTabs, useRememberedTab } from "@/components/naik-amaal/ReadingProgress";
import { Button } from "@/components/ui/button";
import { bookItemSafe } from "@/lib/naik-amaal/bookSafety";

export const Route = createFileRoute("/bahar/topic/$id")({
  head: () => ({
    meta: [
      { title: "Bahar-e-Shariat chapter — Naik Amaal" }, { name: "description", content: "How to do it, the Ahadith and the sorted Masail of this Bahar-e-Shariat chapter, in the book's own words." },
      { property: "og:title", content: "Bahar-e-Shariat chapter — Naik Amaal" }, { property: "og:description", content: "Tareeqa, Ahadith and Masail from Bahar-e-Shariat, unaltered." },
      { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: TopicPage,
});

type Tab = "tareeqa" | "asaan" | "ahadith" | "masail" | "fatawa" | "rasail" | "sharh";

function StepCard({ step, n, byId, footnotes }: { step: GuideStep; n: number; byId: Map<string, BaharUnit>; footnotes: Record<string, string> }) {
  const { lang } = useStore();
  const { bookmarks, toggleBm } = useBaharPrefs();
  const [full, setFull] = useState<string | null>(null);
  const ur = lang === "ur";
  if (step.pieces.some((p) => !bookItemSafe("bahar", p.id))) return <p className="text-xs text-muted-foreground">{ur ? "Is qadam ka matn tasdeeq ke liye rok diya gaya hai." : "This step's source text is withheld pending verification."}</p>;
  return (
    <ReadingGroup id={`step-${n}`} className="rounded-2xl border border-border bg-card p-3" open={n === 1}>
      <summary className="flex cursor-pointer items-start gap-2 font-bold text-foreground">
        <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">{n}</span>
        <span className="flex-1 text-sm leading-snug">{ur ? step.ru : step.en}</span>
      </summary>
      <div className="mt-3 space-y-2">
        {step.pieces.map((p, i) => {
          const u = byId.get(p.id);
          const r = u ? slicePiece(u.text, p) : null;
          if (!u || !r) return null;
          return (
            <ReadingItem key={`${p.id}-${i}`} id={`bahar:${p.id}:slice:${r.s}-${r.e}`} text={u.text.slice(r.s, r.e).trim()}><div className="rounded-xl bg-secondary/50 p-3">
              <p data-reading-text lang="ur" dir="rtl" className="whitespace-pre-line text-right leading-[2.1] text-foreground" style={{ fontSize: "1.05em" }}>{u.text.slice(r.s, r.e).trim()}</p>
              <button type="button" onClick={() => setFull(full === p.id ? null : p.id)} className="mt-1 text-[11px] font-bold text-primary">
                {full === p.id ? (ur ? "Band karein" : "Close") : (ur ? "Poora matn aur hawala" : "Full text & reference")} · {u.jild ? `J${u.jild} ` : ""}p.{u.p0}
              </button>
              {full === p.id ? <div className="mt-2"><UnitCard u={u} footnotes={footnotes} fullView bookmarked={bookmarks.includes(u.id)} onBookmark={() => toggleBm(u.id)} /></div> : null}
            </div></ReadingItem>
          );
        })}
      </div>
    </ReadingGroup>
  );
}

function TopicPage() {
  const { id } = Route.useParams();
  const { data, lang } = useStore();
  const ur = lang === "ur";
  const { idx } = useBaharIndex();
  const { otherGender } = useBaharPrefs();
  const [td, setTd] = useState<BaharTopicData | null>(null);
  const guide = GUIDES[id];
  const [tab, setTab] = useRememberedTab<Tab>(id, "tareeqa", ["tareeqa", "asaan", "ahadith", "masail", "fatawa", "rasail", "sharh"]);
  useEffect(() => { try { localStorage.setItem("naik-amaal:bahar-last", id); } catch { /* ignore */ } }, [id]);
  const [fd, setFd] = useState<FatawaTopic | null>(null);
  useEffect(() => { setFd(null); loadFatawaTopic(id).then(setFd); }, [id]);
  const [ed, setEd] = useState<EasyTopic | null>(null);
  const [eLinks, setELinks] = useState<Record<string, [string, string][]> | null>(null);
  useEffect(() => { setEd(null); loadEasyTopic(id).then(setEd); loadEasyLinks().then(setELinks).catch(() => {}); }, [id]);
  useEffect(() => { setTd(null); loadTopic(id).then(setTd).catch(() => setTd({ id, units: [], footnotes: {} })); }, [id]);
  const [md, setMd] = useState<MiratTopic | null>(null);
  useEffect(() => { setMd(null); loadMiratTopic(id).then(setMd); }, [id]);
  const [restored, setRestored] = useState(false);
  const topic = idx?.topics.find((t) => t.id === id);
  const visible = topic ? topicVisible(topic, data.preset, otherGender) : true;
  const byId = useMemo(() => new Map((td?.units ?? []).map((u) => [u.id, u])), [td]);
  const hiddenIds = useMemo(() => hiddenBaharIds(md, td?.units ?? [], restored), [md, td, restored]);
  const hGroups = useMemo(() => (td ? hadithGroups(td.units, ur, id).map((g) => ({ ...g, units: g.units.filter((u) => !hiddenIds.has(u.id)) })).filter((g) => g.units.length) : []), [td, ur, id, hiddenIds]);
  const mGroups = useMemo(() => (td ? masailStages(id, topic?.section, td.units, ur) : []), [td, id, topic, ur]);
  const key = useMemo(() => (td && !guide ? keyRulings(td.units) : []), [td, guide]);
  const hCount = hGroups.reduce((a, g) => a + g.units.length, 0);
  const mCount = td ? masailUnits(td.units).length : 0;
  const easyN = ed ? ed.items.filter((i) => easyVisible(i, data.preset, otherGender)).length + (ed.crossItems ?? []).filter((i) => easyVisible(i, data.preset, otherGender)).length : 0;
  const easyLinked = td && eLinks ? masailUnits(td.units).filter((u) => eLinks[u.id]).length : 0;
  const tabs: { id: Tab; label: string; n?: number }[] = [
    { id: "tareeqa", label: guide?.kind === "belief" ? (ur ? "Ahem nukaat" : "Key points") : ur ? "Tareeqa" : "How to" },
    ...(easyN ? [{ id: "asaan" as Tab, label: ur ? "Asaan masail" : "Easy Masail", n: easyN }] : []),
    { id: "ahadith", label: ur ? "Ahadith" : "Ahadith", n: hCount },
    ...(md && md.items.length ? [{ id: "sharh" as Tab, label: ur ? "Hadith o Sharh" : "Hadith & Sharh", n: md.items.length }] : []),
    { id: "masail", label: ur ? "Masail" : "Masail", n: mCount },
    ...(fd && fd.items.length ? [{ id: "fatawa" as Tab, label: "Fatawa", n: fd.items.length }] : []),
    ...(fd && fd.rasail.length ? [{ id: "rasail" as Tab, label: "Rasail", n: fd.rasail.length }] : []),
  ];
  const topicName = (t: string) => idx?.topics.find((x) => x.id === t)?.title_en ?? t;
  const linkedCount = fd ? fd.items.filter((f) => f.br?.length).length : 0;

  return (
    <AppShell title={topic?.title_en ?? "Bahar-e-Shariat"} subtitle={topic ? `${topic.unit_count} ${ur ? "masail / ahadith" : "units"}` : ""}>
      {topic ? <Link to="/bahar/section/$id" params={{ id: topic.section }} className="text-xs font-bold text-primary">← {ur ? "Wapas" : "Back"}</Link> : <Link to="/extra" className="text-xs font-bold text-primary">← {ur ? "Wapas" : "Back"}</Link>}
      {topic ? <h2 lang="ur" dir="rtl" className="text-right text-2xl font-bold leading-loose text-foreground">{topic.title_ur}</h2> : null}
      {!visible ? (
        <p className="rounded-xl bg-secondary p-4 text-sm text-foreground">{ur ? "Yeh bab is profile ki umr/jins ke liye nahin rakha gaya. Ghar ke kisi baligh se poochein." : "This topic isn't shown for this profile's age group. Ask an adult in your family."}</p>
      ) : (
        <>
          <ReadingTabs>
            {tabs.map((t) => (
              <Button variant="ghost" key={t.id} role="tab" aria-selected={tab === t.id} type="button" onClick={() => setTab(t.id)} className={`flex-1 shrink-0 whitespace-nowrap rounded-full px-2.5 py-2 ${tab === t.id ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
                {t.label}{t.n !== undefined ? <span className="opacity-70"> {t.n}</span> : null}
              </Button>
            ))}
          </ReadingTabs>
          <ReadingArea key={`${id}:${tab}`} section={`${id}/${tab}`}>
          {!td ? <p className="text-sm text-muted-foreground">{ur ? "Load ho raha hai…" : "Loading…"}</p> : tab === "tareeqa" ? (
            guide ? (
              <div className="space-y-3">
                <p className="text-[11px] text-muted-foreground">{ur ? "Har qadam ka unwan app ka note hai; neeche kitab ke apne alfaaz hain, bila tabdeeli." : "Step titles are app notes; the text under each is the book's own words, unchanged."}</p>
                {guide.steps.map((s, i) => <StepCard key={i} step={s} n={i + 1} byId={byId} footnotes={td.footnotes} />)}
              </div>
            ) : (
              <div className="space-y-3">
                <p className="rounded-xl bg-secondary p-3 text-xs text-foreground">{ur ? "Is bab ka qadam-ba-qadam tareeqa abhi tayyar ho raha hai. Filhaal kitab ke woh masail jin mein kitab khud 'farz' ya 'wajib' kehti hai:" : "The step-by-step guide for this chapter is still being prepared. Meanwhile, the rulings the book itself marks Farz or Wajib:"}</p>
                {key.length ? <UnitList units={key} footnotes={td.footnotes} /> : <p className="text-sm text-muted-foreground">{ur ? "Masail tab dekhein." : "See the Masail tab."}</p>}
              </div>
            )
          ) : tab === "sharh" && md ? (
            <MiratTab d={md} preset={data.preset} />
          ) : tab === "ahadith" ? (
            <>
            {md && Object.keys(md.hidden).length ? <button type="button" onClick={() => restored ? setRestored(false) : setRestored(true)} className="w-full rounded-xl bg-accent p-2 text-left text-xs font-bold text-accent-foreground">{restored ? (ur ? "Doharay ahadith dobara chhupayein" : "Hide repeated Ahadith again") : (ur ? `${hiddenIds.size} ahadith ab poori sharh ke saath "Hadith o Sharh" tab mein — yahan wapas dikhayein` : `${hiddenIds.size} Ahadith now with full sharh in the Hadith & Sharh tab — show them here too`)}</button> : null}
            {md && md.items.length ? <button type="button" onClick={() => setTab("sharh")} className="w-full rounded-xl bg-secondary p-2 text-left text-xs font-bold text-foreground">{ur ? `${md.items.length} ahadith Mirat-ul-Manajih ki sharh ke saath →` : `${md.items.length} Ahadith with Mirat-ul-Manajih explanation →`}</button> : null}
            {hCount ? <UnitList units={hGroups.flatMap((g) => g.units)} footnotes={td.footnotes} groups={hGroups} /> : <p className="text-sm text-muted-foreground">{ur ? "Is bab mein alag ahadith nahin." : "No separate Ahadith in this chapter."}</p>}
            </>
          ) : tab === "asaan" && ed ? (
            <EasyTab d={ed} otherGender={otherGender} preset={data.preset} />
          ) : tab === "fatawa" && fd ? (
            <FatawaTab d={fd} baharById={byId} topicName={topicName} />
          ) : tab === "rasail" && fd ? (
            <RasailTab d={fd} />
          ) : (
            <>
              {linkedCount ? <button type="button" onClick={() => setTab("fatawa")} className="w-full rounded-xl bg-accent p-2 text-left text-xs font-bold text-accent-foreground">{ur ? `${linkedCount} masail ki mazeed tafseel Fatawa-e-Razaviyyah mein — Fatawa tab →` : `${linkedCount} of these rulings are explained further in Fatawa-e-Razaviyyah — Fatawa tab →`}</button> : null}
              {easyLinked && easyN ? <button type="button" onClick={() => setTab("asaan")} className="w-full rounded-xl bg-accent p-2 text-left text-xs font-bold text-accent-foreground">{ur ? `${easyLinked} masail aasaan alfaaz mein bhi — Asaan masail tab →` : `${easyLinked} of these rulings also in easy words — Easy Masail tab →`}</button> : null}
              <UnitList units={masailUnits(td.units)} footnotes={td.footnotes} groups={mGroups} />
            </>
          )}
          </ReadingArea>
          <SourceNote />
          <p className="text-xs text-muted-foreground">{ur ? "Na-mukammal ya mashkook matn tasdeeq tak chhupaya gaya hai. Jawab na mile to Dar-ul-Ifta Ahl-e-Sunnat se poochein." : "Incomplete or suspect passages are withheld pending verification. If an answer is missing, consult Dar-ul-Ifta Ahl-e-Sunnat."}</p>
        </>
      )}
    </AppShell>
  );
}
