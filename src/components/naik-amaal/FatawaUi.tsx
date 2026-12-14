import { Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/naik-amaal/store";
import type { BaharUnit } from "@/lib/naik-amaal/bahar";
import { fatwaLayers, groupFatawa, hawala, type FatawaTopic, type Fatwa } from "@/lib/naik-amaal/fatawa";
import { ReadingGroup, ReadingItem, usePassageOpen, useReadingHistory, useReadingScope } from "./ReadingProgress";
import { bookItemSafe } from "@/lib/naik-amaal/bookSafety";

const UrText = ({ children, className = "", track = false }: { children: string; className?: string; track?: boolean }) => (
  <p data-reading-text={track || undefined} lang="ur" dir="rtl" className={`whitespace-pre-line text-right leading-[2.1] text-foreground ${className}`}>{children}</p>
);

export function FatwaCard({ f, baharById, topicName }: { f: Fatwa; baharById?: Map<string, BaharUnit>; topicName?: (id: string) => string }) {
  const { lang } = useStore();
  const ur = lang === "ur";
  const [open, setOpen] = usePassageOpen(`fatawa:${f.id}`);
  const [showBahar, setShowBahar] = useState(false);
  const { q, a } = useMemo(() => fatwaLayers(f.t), [f.t]);
  const linked = (f.br ?? []).map((id) => baharById?.get(id)).filter(Boolean) as BaharUnit[];
  if (!bookItemSafe("fatawa", f.id)) return null;
  return (
    <ReadingItem id={`fatawa:${f.id}`} text={f.t} onResume={() => setOpen(true)}><article className="surface rounded-2xl border border-border p-3">
      <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-primary">{f.no ? `${ur ? "Masla" : "Fatwa"} ${f.no}` : "Fatwa"}</span>
        <span className="text-muted-foreground">J{f.j} · p.{f.p0}</span>
        {f.br?.length ? <button type="button" onClick={() => setShowBahar(!showBahar)} className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">{ur ? "Bahar mein bhi" : "Also in Bahar"}</button> : null}
      </div>
      {q && !open ? (
        <>
          <p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">{ur ? "Sawal" : "Question"}</p>
          <UrText track className="font-semibold">{f.t.slice(q[0], q[1]).trim()}</UrText>
          {/* Do not present a first-sentence verdict stripped of its qualifications. */}
        </>
      ) : !open ? <p className="text-xs text-muted-foreground">{ur ? "Poora fatwa hawale ke saath kholein." : "Open the complete fatwa with its references."}</p> : <UrText track>{f.t}</UrText>}
      {open && f.src?.length ? (
        <div className="mt-2 rounded-xl bg-secondary/50 p-2 text-[11px]">
          <p className="font-bold text-foreground">{ur ? "Kitab ke hawalajaat" : "Book's references"}</p>
          {f.src.map((s, i) => <p key={i} lang="ur" dir="rtl" className="whitespace-pre-line text-right leading-loose text-muted-foreground">{s.text}</p>)}
        </div>
      ) : null}
      {showBahar && linked.length ? (
        <div className="mt-2 space-y-1 rounded-xl border border-border p-2">
          <p className="text-[11px] font-bold text-foreground">{ur ? "Bahar-e-Shariat ka mutalliq masla" : "Related Bahar-e-Shariat ruling"}</p>
          {linked.map((u) => <ReadingItem key={u.id} id={`bahar:${u.id}`} text={u.text}><UrText track className="text-sm">{u.text}</UrText></ReadingItem>)}
        </div>
      ) : null}
      {f.c === "low" && f.alt?.length && topicName ? (
        <p className="mt-1 text-[10px] text-muted-foreground">{ur ? "Shayad in abwab se bhi:" : "May also belong to:"} {f.alt.map((t) => <Link key={t} to="/bahar/topic/$id" params={{ id: t }} className="mx-1 font-bold text-primary">{topicName(t)}</Link>)}</p>
      ) : null}
      <button type="button" onClick={() => setOpen(!open)} className="mt-2 text-[11px] font-bold text-primary">
        {open ? (ur ? "Mukhtasar dikhayein" : "Show short") : (ur ? "Asal fatwa aur hawala" : "Original fatwa & reference")}
      </button>
      <p className="mt-1 text-[10px] text-muted-foreground">{hawala(f)}</p>
    </article></ReadingItem>
  );
}

export function FatawaTab({ d, baharById, topicName }: { d: FatawaTopic; baharById: Map<string, BaharUnit>; topicName: (id: string) => string }) {
  const { lang } = useStore();
  const ur = lang === "ur";
  const { main, low } = useMemo(() => groupFatawa(d), [d]);
  const [limit, setLimit] = useState(40);
  const section = useReadingScope();
  const { state: history } = useReadingHistory();
  const resumeItem = history.anchors[history.threads[section] || section]?.item;
  useEffect(() => { const index = main.flatMap(g => g.items).findIndex(f => `fatawa:${f.id}` === resumeItem); setLimit(Math.max(40, index + 1)); }, [d, resumeItem]);
  let shown = 0;
  if (!main.length && !low.length) return <p className="text-sm text-muted-foreground">{ur ? "Is bab ke liye Fatawa-e-Razaviyyah mein alag fatawa nahin mile." : "No separate fatawa from Fatawa-e-Razaviyyah for this chapter."}</p>;
  return (
    <div className="space-y-3">
      <p className="text-[11px] text-muted-foreground">{ur ? "Sawal kitab ke apne alfaaz hain. Jawab ki tamam sharaait ke liye poora fatwa kholein." : "Questions use the book's own words. Open the complete fatwa to read the answer with all its conditions."}</p>
      {main.map((g) => {
        if (shown >= limit) return null;
        const items = g.items.slice(0, Math.max(0, limit - shown));
        shown += items.length;
        return (
          <ReadingGroup id={g.id} key={g.id} className="surface rounded-2xl border border-border p-3">
            <summary lang="ur" dir="rtl" className="cursor-pointer text-right text-base font-bold text-primary">{g.label} <span className="text-xs text-muted-foreground">({g.items.length})</span></summary>
            {items.map((f) => <FatwaCard key={f.id} f={f} baharById={baharById} />)}
          </ReadingGroup>
        );
      })}
      {shown >= limit ? <button type="button" onClick={() => setLimit(limit + 60)} className="w-full rounded-xl bg-secondary py-2 text-sm font-bold text-foreground">{ur ? "Mazeed fatawa" : "More fatawa"}</button> : null}
      {low.length ? (
        <ReadingGroup id="possibly-related" className="rounded-2xl border border-dashed border-border p-3">
          <summary className="cursor-pointer text-sm font-bold text-foreground">{ur ? "Shayad mutalliq" : "Possibly related"} ({low.length})</summary>
          <p className="mt-1 text-[11px] text-muted-foreground">{ur ? "In ka is bab se ta'alluq yaqeeni nahin — hawala aur doosre mumkin abwab saath hain." : "These may belong to this chapter, but it isn't certain. Each shows its reference and other possible chapters."}</p>
          <div className="mt-2 space-y-2">{low.slice(0, 80).map((f) => <FatwaCard key={f.id} f={f} baharById={baharById} topicName={topicName} />)}</div>
        </ReadingGroup>
      ) : null}
    </div>
  );
}

export function RasailTab({ d }: { d: FatawaTopic }) {
  const { lang } = useStore();
  const ur = lang === "ur";
  return (
    <div className="space-y-2">
      <p className="text-[11px] text-muted-foreground">{ur ? "A'la Hazrat ke mufassal rasail — har risala ek reader mein, fehrist ke saath." : "A'la Hazrat's detailed treatises — each opens in one reader with its contents."}</p>
      {d.rasail.map((r) => (
        <Link key={r.id} to="/fatawa/risala/$id" params={{ id: r.id }} className="surface block rounded-2xl border border-border p-3 hover:bg-secondary">
          <span lang="ur" dir="rtl" className="block text-right font-bold leading-loose text-foreground">{r.title}</span>
          <span className="text-[11px] text-muted-foreground">J{r.j} · p.{r.p0}–{r.p1} · {r.n} {ur ? "hisse" : "parts"}{r.c === "low" ? (ur ? " · ta'alluq ghair yaqeeni" : " · placement uncertain") : ""}</span>
        </Link>
      ))}
    </div>
  );
}
