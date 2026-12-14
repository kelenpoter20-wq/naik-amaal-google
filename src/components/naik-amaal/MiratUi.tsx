import { useEffect, useMemo, useState } from "react";
import { useStore } from "@/lib/naik-amaal/store";
import { chunk, miratStages, miratVisible, type MiratItem, type MiratTopic } from "@/lib/naik-amaal/mirat";
import { Button } from "@/components/ui/button";
import type { Preset } from "@/lib/naik-amaal/profiles";
import { ReadingGroup, ReadingItem, usePassageOpen, useReadingHistory } from "./ReadingProgress";
import { bookItemSafe } from "@/lib/naik-amaal/bookSafety";

const readKey = (pid: string) => `naik-amaal:mirat-read:${pid}`;
function useRead(pid: string) {
  const { state: history } = useReadingHistory();
  const [set, setSet] = useState<Set<string>>(new Set());
  useEffect(() => { try { setSet(new Set(JSON.parse(localStorage.getItem(readKey(pid)) || "[]"))); } catch { setSet(new Set()); } }, [pid]);
  const mark = (u: string) => setSet((prev) => {
    if (prev.has(u)) return prev;
    const n = new Set(prev); n.add(u);
    try { localStorage.setItem(readKey(pid), JSON.stringify([...n])); } catch { /* storage full */ }
    return n;
  });
  return [new Set([...set, ...Object.keys(history.read).filter(id => history.read[id] && id.startsWith("mirat:")).map(id => id.slice(6))]), mark] as const;
}

const Ur = ({ children, className = "" }: { children: string; className?: string }) => (
  <p data-reading-text lang="ur" dir="rtl" className={`whitespace-pre-line text-right leading-[2.1] text-foreground ${className}`}>{children}</p>
);

const FLAG: Record<MiratItem["rf"], [string, string] | null> = {
  duplicate_in_big_books: ["Yehi hadith Bahar/Fatawa mein bhi", "Same hadith also in Bahar/Fatawa"],
  partly_in_big_books: ["Kuch hissa Bahar/Fatawa mein bhi", "Partly in Bahar/Fatawa"],
  possible_overlap_review: ["Mumkin milta julta — tasdeeq nahin", "Possible overlap — not confirmed"],
  unique: null,
};

export function MiratCard({ it, read, onOpen }: { it: MiratItem; read: boolean; onOpen: () => void }) {
  const { lang } = useStore();
  const ur = lang === "ur";
  const [open, setOpen] = usePassageOpen(`mirat:${it.u}`);
  const tr = it.t.slice(0, it.e), sh = it.t.slice(it.e);
  if (!bookItemSafe("mirat", it.u)) return null;
  if (!open) {
    return (
      <ReadingItem id={`mirat:${it.u}`} text={it.t} onResume={() => setOpen(true)}><Button variant="ghost" type="button" onClick={() => { setOpen(true); }} className={`surface flex h-auto w-full items-start gap-2 whitespace-normal rounded-2xl border border-border p-3 text-left ${read ? "opacity-70" : ""}`}>
        <span className={`mt-1 size-2 shrink-0 rounded-full ${read ? "bg-primary" : "bg-border"}`} />
        <span lang="ur" dir="rtl" className="flex-1 text-right text-sm leading-loose text-foreground">{it.h}</span>
        <span className="shrink-0 text-[10px] font-bold text-muted-foreground">#{it.n}</span>
      </Button></ReadingItem>
    );
  }
  const flag = FLAG[it.rf];
  return (
    <ReadingItem id={`mirat:${it.u}`} text={it.t} onResume={() => setOpen(true)}><article className="surface space-y-2 rounded-2xl border border-border p-3">
      <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-primary">Mishkat #{it.n}{it.inf ? (ur ? " (andaza)" : " (inferred)") : ""} · PDF p.{it.pg}</span>
        {flag ? <span className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">{ur ? flag[0] : flag[1]}</span> : null}
        <Button variant="ghost" type="button" onClick={() => setOpen(false)} className="ml-auto h-auto px-2 py-0.5 text-[10px]">{ur ? "Band" : "Close"}</Button>
      </div>
      <p lang="ur" dir="rtl" className="text-right text-xs font-bold text-muted-foreground">{it.h}</p>
      <details open className="rounded-xl border border-border p-2">
        <summary className="cursor-pointer text-xs font-bold text-foreground">{sh ? (ur ? "Hadith (tarjuma)" : "Hadith (translation)") : (ur ? "Hadith aur sharh" : "Hadith & sharh")}</summary>
        <Ur className="mt-1 text-[15px]">{tr}</Ur>
      </details>
      {sh ? (
        <details className="rounded-xl border border-border p-2">
          <summary className="cursor-pointer text-xs font-bold text-foreground">{ur ? "Sharh — Mufti Ahmad Yar Khan Naeemi" : "Explanation (sharh) — Mufti Ahmad Yar Khan Naeemi"}</summary>
          <Ur className="mt-1 text-[15px]">{sh}</Ur>
        </details>
      ) : null}
      <details className="rounded-xl bg-secondary p-2 text-[11px] text-muted-foreground">
        <summary className="cursor-pointer font-bold">{ur ? "Hawala" : "Source"}</summary>
        <p className="mt-1">Mirat-ul-Manajih Sharh Mishkat-ul-Masabih · Jild {it.v} · PDF p.{it.pg} · Hadith {it.n}</p>
        <p lang="ur" dir="rtl" className="text-right">{[it.kb, it.bab, it.fs].filter(Boolean).join(" · ")}</p>
        {it.pb.length ? <ul className="mt-1 list-disc pl-4">{it.pb.map((p) => <li key={p.id}>{p.s === "b" ? "Bahar-e-Shariat" : "Fatawa-e-Razaviyyah"} — {p.w} ({p.x})</li>)}</ul> : null}
        <p className="mt-1">{ur ? "PDF ka Arabi matn bigra hua tha, is liye sirf Urdu dikhayi gayi hai — alfaaz kitab ke apne hain." : "The PDF's Arabic text was garbled, so only the Urdu is shown — words are the book's own, unchanged."}</p>
      </details>
    </article></ReadingItem>
  );
}

export function MiratTab({ d, preset }: { d: MiratTopic; preset: Preset | undefined }) {
  const { lang, profile } = useStore();
  const ur = lang === "ur";
  const [read, mark] = useRead(profile.id);
  const visible = useMemo(() => ({ ...d, items: d.items.filter((i) => miratVisible(i, preset)) }), [d, preset]);
  const stages = useMemo(() => miratStages(visible, ur), [visible, ur]);
  const total = visible.items.length, done = visible.items.filter((i) => read.has(i.u)).length;
  return (
    <div className="space-y-3">
      <p className="text-[11px] text-muted-foreground">{ur ? "Mirat-ul-Manajih: har hadith ke saath Mufti Ahmad Yar Khan Naeemi ki sharh. Amal ki tarteeb se: pehle fazail, phir tareeqa, phir kya torta hai." : "Mirat-ul-Manajih: each hadith with Mufti Ahmad Yar Khan Naeemi's explanation, in the order you do the act — virtues first, then method, then what breaks it."}</p>
      {total ? (
        <div className="flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-primary" style={{ width: `${(done / total) * 100}%` }} /></div>
          <span className="text-[11px] text-muted-foreground">{done}/{total}</span>
        </div>
      ) : null}
      {stages.map((s, si) => (
        <ReadingGroup id={s.id} key={s.id} open={si === 0 && stages.length === 1} className="surface rounded-2xl border border-border p-2">
          <summary className="flex cursor-pointer items-center gap-2 py-1.5 text-sm font-bold text-foreground">
            <span className="flex-1">{si + 1}. {s.label}</span>
            <span className="rounded-full bg-secondary px-2 py-0.5 text-[10px] text-muted-foreground">{s.items.filter((i) => read.has(i.u)).length}/{s.items.length}</span>
          </summary>
          <div className="space-y-2 pt-1">
            {chunk(s.items).map((part, pi, all) => all.length > 1 ? (
              <ReadingGroup id={`part-${pi}`} key={pi} className="border-l-2 border-border pl-2">
                <summary className="cursor-pointer py-1 text-[13px] font-bold text-foreground">{ur ? "Hissa" : "Part"} {pi + 1} <span className="text-[10px] text-muted-foreground">({part.filter((i) => read.has(i.u)).length}/{part.length})</span></summary>
                <div className="space-y-2 pt-1">{part.map((it) => <MiratCard key={it.u} it={it} read={read.has(it.u)} onOpen={() => mark(it.u)} />)}</div>
              </ReadingGroup>
            ) : <div key={pi} className="space-y-2">{part.map((it) => <MiratCard key={it.u} it={it} read={read.has(it.u)} onOpen={() => mark(it.u)} />)}</div>)}
          </div>
        </ReadingGroup>
      ))}
    </div>
  );
}
