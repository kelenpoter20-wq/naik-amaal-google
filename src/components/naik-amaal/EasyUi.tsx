import { useEffect, useMemo, useState, useRef } from "react";
import { useStore } from "@/lib/naik-amaal/store";
import { loadTopic, type BaharUnit } from "@/lib/naik-amaal/bahar";
import { loadFatawaTopic, type Fatwa } from "@/lib/naik-amaal/fatawa";
import { Link } from "@tanstack/react-router";
import { BOOK_NAME, cleanEasy, easyLayers, confirmedPairs, easyVisible, loadEasyIndex, treeEasy, type EasyNode, weakPairs, type EasyIndex, type EasyItem, type EasyPair, type EasyTopic } from "@/lib/naik-amaal/easyNamaz";
import { ReadingGroup, ReadingItem, usePassageOpen, useReadingHistory } from "./ReadingProgress";
import { bookItemSafe } from "@/lib/naik-amaal/bookSafety";
import { FatwaCard } from "./FatawaUi";
import { Button } from "@/components/ui/button";

const UrText = ({ children, className = "", track = false }: { children: string; className?: string; track?: boolean }) => (
  <p data-reading-text={track || undefined} lang="ur" dir="rtl" className={`whitespace-pre-line text-right leading-[2.1] text-foreground ${className}`}>{children}</p>
);

const ST_LABEL: Record<EasyPair["st"], [string, string]> = {
  strong: ["Wahi masla", "Same ruling"], partial: ["Milta julta", "Overlaps"], cited: ["Kitab ne is safhe ka hawala diya", "Page cited by the book"], weak: ["Mumkin — tasdeeq nahin", "Possible — not confirmed"],
};

function Original({ p }: { p: EasyPair }) {
  const { lang } = useStore();
  const ur = lang === "ur";
  const [u, setU] = useState<BaharUnit | Fatwa | null | undefined>(undefined);
  useEffect(() => {
    if (!p.tp) { setU(null); return; }
    if (p.s === "b") loadTopic(p.tp).then((d) => setU(d.units.find((x) => x.id === p.id) ?? null)).catch(() => setU(null));
    else loadFatawaTopic(p.tp).then((d) => setU(d.items.find((x) => x.id === p.id) ?? null));
  }, [p]);
  const label = ur ? ST_LABEL[p.st][0] : ST_LABEL[p.st][1];
  if (u === undefined) return <p className="text-xs text-muted-foreground">{ur ? "Load ho raha hai…" : "Loading…"}</p>;
  if (u === null) return <p className="text-xs text-muted-foreground">{p.s === "b" ? "Bahar-e-Shariat" : "Fatawa-e-Razaviyyah"} · {p.pg ?? p.id} — {ur ? "matn yahan dastiyab nahin" : "text not available here"}</p>;
  if (p.s === "f") return <div><p className="mb-1 text-[10px] font-bold text-primary">Fatawa-e-Razaviyyah · {label}</p><FatwaCard f={u as Fatwa} /></div>;
  const b = u as BaharUnit;
  return (
    <ReadingItem id={`bahar:${b.id}`} text={b.text}><div className="rounded-xl border border-border bg-card/60 p-2">
      <p className="mb-1 text-[10px] font-bold text-primary">Bahar-e-Shariat · J{b.jild} p.{b.p0}{b.p1 !== b.p0 ? `–${b.p1}` : ""} · {label}</p>
      <UrText track className="text-sm">{b.text}</UrText>
    </div></ReadingItem>
  );
}

export function EasyCard({ it, read, onOpen }: { it: EasyItem; read?: boolean; onOpen?: () => void }) {
  const { lang } = useStore();
  const ur = lang === "ur";
  const [open, setOpen] = useState(false);
  const conf = confirmedPairs(it), weak = weakPairs(it);
  const text = useMemo(() => cleanEasy(it.t), [it.t]);
  const [body, setBody] = usePassageOpen(`easy:${it.u}`, !onOpen);
  const layers = easyLayers(it);
  if (!bookItemSafe("easy", it.u)) return null;
  if (!body) {
    const head = it.h ? it.h : it.q && it.q !== it.t ? it.q : text.split(/\s+/).slice(0, 16).join(" ") + "…";
    return (
      <ReadingItem id={`easy:${it.u}`} text={text} onResume={() => setBody(true)}><Button variant="ghost" type="button" onClick={() => { setBody(true); }} className={`surface flex h-auto w-full whitespace-normal items-start gap-2 rounded-2xl border border-border p-3 text-left ${read ? "opacity-70" : ""}`}>
        <span className={`mt-1 size-2 shrink-0 rounded-full ${read ? "bg-primary" : "bg-border"}`} />
        <span lang="ur" dir="rtl" className="flex-1 text-right text-sm leading-loose text-foreground">{cleanEasy(head)}</span>
      </Button></ReadingItem>
    );
  }
  return (
    <ReadingItem id={`easy:${it.u}`} text={text} onResume={() => setBody(true)}><article className="surface rounded-2xl border border-border p-3">
      <div className="mb-1 flex flex-wrap items-center gap-1.5 text-[10px] font-bold">
        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-primary">{BOOK_NAME[it.b]} · {it.pdf ? "PDF " : ""}p.{it.p}{it.p1 !== it.p ? `–${it.p1}` : ""}</span>
        {it.g === "f" ? <span className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">{ur ? "Khawateen" : "Women"}</span> : null}
        {it.g === "h" ? <span className="rounded-full bg-accent px-2 py-0.5 text-accent-foreground">{ur ? "Miyan biwi dono ke liye" : "For husband & wife"}</span> : null}
        {!it.pr.length ? <span className="text-muted-foreground">{ur ? `Sirf ${BOOK_NAME[it.b]}` : `Only in ${BOOK_NAME[it.b]}`}</span> : null}
      </div>
      {it.ref ? <p className="mb-2 text-[10px] text-muted-foreground">PDF p.{it.ref.pdf[0]}{it.ref.pdf[1] !== it.ref.pdf[0] ? `–${it.ref.pdf[1]} · ${ur ? "is range mein; asal safha tasdeeq talab" : "within this range; exact page unverified"}` : ""}</p> : null}
      {it.qc === "chart" ? <p className="mb-2 rounded-lg border border-border bg-secondary p-2 text-xs text-foreground">{ur ? "PDF ka jadwal tootay huay matn mein hai. Is se wirasat ka hissa na nikalein; asal PDF aur mahir se tasdeeq karein." : "This inheritance table has fragmented PDF text. Do not calculate shares from it; check the original PDF with a qualified specialist."}</p> : null}
      {it.h ? <p lang="ur" dir="rtl" className="mb-1 text-right text-xs font-bold text-muted-foreground">{cleanEasy(it.h)}</p> : null}
      {layers.question ? <p className="text-[10px] font-bold text-muted-foreground">{ur ? "Sawal" : "Question"}</p> : null}
      {layers.question ? <UrText track className="mb-2 font-semibold">{layers.question}</UrText> : null}
      {layers.answer ? <p className="text-[10px] font-bold text-muted-foreground">{ur ? "Jawab" : "Answer"}</p> : null}
      <UrText track>{layers.answer ?? text}</UrText>
      {layers.answer ? <details className="mt-3"><summary className="cursor-pointer text-xs font-bold text-primary">{ur ? "Poora asal matn" : "Full original text"}</summary><UrText track>{it.t}</UrText></details> : null}
      {conf.length ? (
        <Button variant="ghost" type="button" onClick={() => setOpen(!open)} className="mt-2 rounded-full bg-secondary px-3 py-1 text-[11px] font-bold text-primary">
          {open ? (ur ? "Band karein" : "Close") : (ur ? `Asal kitab mein (${conf.length})` : `In the original book (${conf.length})`)}
        </Button>
      ) : null}
      {open ? <div className="mt-2 space-y-2">{conf.map((p) => <Original key={p.s + p.id} p={p} />)}</div> : null}
      {weak.length ? (
        <details className="mt-2 text-[11px]">
          <summary className="cursor-pointer font-bold text-muted-foreground">{ur ? "Mumkin mutalliq — tasdeeq nahin" : "Possible match — not confirmed"} ({weak.length})</summary>
          <div className="mt-2 space-y-2">{weak.map((p) => <Original key={p.s + p.id} p={p} />)}</div>
        </details>
      ) : null}
      <p className="mt-1 text-[10px] text-muted-foreground">{ur ? "Asal kitab ka matn" : "Source text"} · {it.pdf ? "PDF " : ""}p.{it.p}{it.al?.length ? ` · ${ur ? "yeh bhi" : "also"}: ${it.al.map(([b, p]) => `${BOOK_NAME[b]} p.${p}`).join(", ")}` : ""}</p>
    </article></ReadingItem>
  );
}

const readKey = (pid: string) => `naik-amaal:easy-read:${pid}`;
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
  return [new Set([...set, ...Object.keys(history.read).filter(id => history.read[id] && id.startsWith("easy:")).map(id => id.slice(5))]), mark] as const;
}
const countRead = (n: EasyNode, r: Set<string>): number => n.items.filter((i) => r.has(i.u)).length + n.kids.reduce((s, k) => s + countRead(k, r), 0);
const hasUnread = (n: EasyNode, r: Set<string>) => countRead(n, r) < n.n;

function Group({ node, depth, read, mark, openId }: { node: EasyNode; depth: number; read: Set<string>; mark: (u: string) => void; openId: string | null }) {
  const done = countRead(node, read);
  const element = useRef<HTMLDivElement>(null);
  useEffect(() => { if (openId && (openId === node.id || openId.startsWith(node.id + "~"))) { const details = element.current?.querySelector("details"); if (details) details.open = true; } }, [openId, node.id]);
  return <div ref={element} id={`eg-${node.id}`}><ReadingGroup id={node.id} className={depth ? "border-l-2 border-border pl-2" : "surface rounded-2xl border border-border p-2"}>
    <summary className="flex cursor-pointer items-center gap-2 py-1.5">
      <span dir="auto" className={`flex-1 font-bold text-foreground ${depth ? "text-[13px]" : "text-sm"}`}>{node.label}</span>
      <span className="text-[10px] text-muted-foreground">{done}/{node.n}</span>
    </summary>
    <div className="space-y-2 pb-1">
      {node.kids.map(k => <Group key={k.id} node={k} depth={depth + 1} read={read} mark={mark} openId={openId} />)}
      {node.items.map(it => <EasyCard key={it.u} it={it} read={read.has(it.u)} onOpen={() => mark(it.u)} />)}
    </div>
  </ReadingGroup></div>;
}

export function EasyTab({ d, otherGender, preset }: { d: EasyTopic; otherGender: boolean; preset: Parameters<typeof easyVisible>[1] }) {
  const { lang, profile } = useStore();
  const ur = lang === "ur";
  const [idx, setIdx] = useState<EasyIndex | null>(null);
  const [read, mark] = useRead(profile.id);
  const [openId, setOpenId] = useState<string | null>(null);
  useEffect(() => { loadEasyIndex().then(setIdx).catch(() => {}); }, []);
  const items = useMemo(() => d.items.filter((i) => easyVisible(i, preset, otherGender)), [d, preset, otherGender]);
  const cross = useMemo(() => (d.crossItems ?? []).filter((i) => easyVisible(i, preset, otherGender)), [d, preset, otherGender]);
  const sure = useMemo(() => treeEasy(items.filter((i) => !i.lc), idx), [items, idx]);
  const review = useMemo(() => items.filter((i) => i.lc), [items]);
  const reviewTree = useMemo(() => treeEasy(review, idx), [review, idx]);
  const reviewGroups = reviewTree.kids.length ? reviewTree.kids : reviewTree.items.length ? [{ ...reviewTree, id: "review", label: ur ? "Tasdeeq talab" : "Needs review" }] : [];
  const groups = sure.kids.length ? sure.kids : sure.items.length ? [{ ...sure, id: "all", label: ur ? "Masail" : "Rulings" }] : [];
  const resume = () => {
    const find = (n: EasyNode): EasyNode | null => { if (n.items.some((i) => !read.has(i.u))) return n; for (const k of n.kids) { const f = find(k); if (f) return f; } return null; };
    const leaf = groups.map((g) => hasUnread(g, read) ? find(g) : null).find(Boolean);
    if (leaf) { setOpenId(leaf.id); setTimeout(() => document.getElementById(`eg-${leaf.id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80); }
  };
  const total = items.length - review.length, done = groups.reduce((s, g) => s + countRead(g, read), 0);
  return (
    <div className="space-y-3">
      <p className="text-[11px] text-muted-foreground">{ur ? "Aaj kal ki aasaan Urdu (Maktaba-tul-Madina), chhote hisson mein. Masla dabayein to poora khulega; \"Asal kitab mein\" se Bahar/Fatawa ka asal matn." : "Today's easy Urdu (Maktaba-tul-Madina), in small groups. Tap a question to open it; \"In the original book\" shows the untouched Bahar/Fatawa text."}</p>
      {d.see?.length ? <div className="flex flex-wrap gap-2">{d.see.map(([t, l]) => <Link key={t} to="/bahar/topic/$id" params={{ id: t }} className="rounded-full bg-accent px-3 py-1 text-[11px] font-bold text-accent-foreground">{ur ? "Yeh bhi dekhein" : "See also"}: {l} →</Link>)}</div> : null}
      {total ? (
        <div className="flex items-center gap-2">
          <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-primary" style={{ width: `${(done / total) * 100}%` }} /></div>
          <span className="text-[11px] text-muted-foreground">{done}/{total}</span>
          {done < total ? <Button type="button" onClick={resume} className="rounded-full bg-primary px-3 py-1 text-[11px] font-bold text-primary-foreground">{ur ? (done ? "Jahan chhora tha" : "Shuru karein") : (done ? "Continue" : "Start")}</Button> : null}
        </div>
      ) : null}
      {groups.map((g) => <Group key={g.id} node={g} depth={0} read={read} mark={mark} openId={openId} />)}
      {cross.length ? (
        <details className="rounded-2xl border border-border p-3">
          <summary className="cursor-pointer text-sm font-bold text-foreground">{ur ? "Biwi ke ayyam (Haiz/Nifas) — shohar ke liye ahkam" : "Wife's periods — rulings for the husband"} ({cross.length})</summary>
          <div className="mt-2 space-y-2">{cross.map((it) => <EasyCard key={it.u} it={it} read={read.has(it.u)} onOpen={() => mark(it.u)} />)}</div>
        </details>
      ) : null}
      {review.length ? (
        <details className="rounded-2xl border border-dashed border-border p-3">
          <summary className="cursor-pointer text-sm font-bold text-foreground">{ur ? "Tarteeb ghair yaqeeni" : "Placement uncertain"} ({review.length})</summary>
          <div className="mt-2 space-y-2">{reviewGroups.map((g) => <Group key={g.id} node={g} depth={1} read={read} mark={mark} openId={null} />)}</div>
        </details>
      ) : null}
    </div>
  );
}
