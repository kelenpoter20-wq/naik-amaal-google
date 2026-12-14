import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Bookmark, BookmarkCheck, CheckCircle2, Circle, ScrollText } from "lucide-react";
import { useStore } from "@/lib/naik-amaal/store";
import { extractUnit, termsIn, wordRe, type Extract } from "@/lib/naik-amaal/baharExtract";
import type { GlossEntry } from "@/lib/naik-amaal/baharGlossary";
import { footnoteKeys, loadIndex, type BaharIndex, type BaharUnit } from "@/lib/naik-amaal/bahar";
import { ReadingItem, ReadingGroup, usePassageOpen, useReadingHistory, useReadingScope } from "./ReadingProgress";
import { bookItemSafe } from "@/lib/naik-amaal/bookSafety";

export function useBaharIndex() {
  const [idx, setIdx] = useState<BaharIndex | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { loadIndex().then(setIdx).catch(() => setErr(true)); }, []);
  return { idx, err };
}

const bmKey = (pid: string) => `naik-amaal:bahar-bm:${pid}`;
const ogKey = "naik-amaal:bahar-other-gender";

export function useBaharPrefs() {
  const { profile } = useStore();
  const pid = profile.id;
  const { state: history, update: updateHistory } = useReadingHistory();
  const [bm, setBm] = useState<string[]>([]);
  const [other, setOther] = useState(false);
  const [full, setFull] = useState(false);
  useEffect(() => {
    try { setBm(JSON.parse(localStorage.getItem(bmKey(pid)) ?? "[]")); } catch { setBm([]); }
    try { setFull(JSON.parse(localStorage.getItem(`naik-amaal:bahar-full:${pid}`) ?? "false")); } catch { setFull(false); }
    try { setOther(JSON.parse(localStorage.getItem(`${ogKey}:${pid}`) ?? "false")); } catch { setOther(false); }
  }, [pid]);
  const toggleBm = (id: string) => setBm((cur) => {
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : [id, ...cur];
    localStorage.setItem(bmKey(pid), JSON.stringify(next));
    return next;
  });
  const setOtherGender = (v: boolean) => { setOther(v); localStorage.setItem(`${ogKey}:${pid}`, JSON.stringify(v)); };
  const setFullView = (v: boolean) => { setFull(v); localStorage.setItem(`naik-amaal:bahar-full:${pid}`, JSON.stringify(v)); };
  const [read, setRead] = useState<string[]>([]);
  const [scale, setScaleS] = useState(1);
  useEffect(() => {
    try { setRead(JSON.parse(localStorage.getItem(`naik-amaal:bahar-read:${pid}`) ?? "[]")); } catch { setRead([]); }
    setScaleS(Number(localStorage.getItem(`naik-amaal:bahar-scale:${pid}`)) || 1);
  }, [pid]);
  const toggleRead = (id: string) => {
    const wasRead = read.includes(id) || !!history.read[`bahar:${id}`];
    if (wasRead) updateHistory(s => ({ ...s, read: { ...s.read, [`bahar:${id}`]: false } }));
    setRead(cur => {
      const next = wasRead ? cur.filter(x => x !== id) : [...cur, id];
      localStorage.setItem(`naik-amaal:bahar-read:${pid}`, JSON.stringify(next));
      return next;
    });
  };
  const setScale = (v: number) => { setScaleS(v); localStorage.setItem(`naik-amaal:bahar-scale:${pid}`, String(v)); };
  return { bookmarks: bm, toggleBm, otherGender: other, setOtherGender, fullView: full, setFullView, read: [...new Set([...read, ...Object.keys(history.read).filter(id => history.read[id] && id.startsWith("bahar:") && !id.includes(":slice:")).map(id => id.slice(6))])], toggleRead, scale, setScale };
}

const KIND: Record<string, { en: string; ur: string }> = {
  masla: { en: "Mas'ala", ur: "مسئلہ" }, hadith: { en: "Hadith", ur: "حدیث" }, aqeedah: { en: "Aqeedah", ur: "عقیدہ" }, text: { en: "Text", ur: "متن" },
};

const VERDICT_TONE: Record<string, string> = {
  "فرض": "bg-primary text-primary-foreground", "واجب": "bg-primary/80 text-primary-foreground",
  "حرام": "bg-destructive text-destructive-foreground", "ناجائز": "bg-destructive text-destructive-foreground", "مکروہ تحریمی": "bg-destructive/80 text-destructive-foreground",
  "فاسد": "bg-destructive/80 text-destructive-foreground", "باطل": "bg-destructive/80 text-destructive-foreground", "ٹوٹ جائے گا": "bg-destructive/80 text-destructive-foreground", "جاتا رہا": "bg-destructive/80 text-destructive-foreground",
  "کفارہ": "bg-accent text-accent-foreground", "دم": "bg-accent text-accent-foreground", "قضا": "bg-accent text-accent-foreground", "صدقہ": "bg-accent text-accent-foreground",
};

/** Text with tappable hard words (dotted underline). The text itself is untouched. */
function Rich({ text, terms, onTerm }: { text: string; terms: GlossEntry[]; onTerm: (g: GlossEntry) => void }) {
  if (!terms.length) return <>{text}</>;
  const hits: { s: number; e: number; g: GlossEntry }[] = [];
  for (const g of terms) {
    const re = wordRe(g.w);
    let m: RegExpExecArray | null;
    while ((m = re.exec(text))) { const s = m.index + (m[1]?.length ?? 0); hits.push({ s, e: s + g.w.length, g }); }
  }
  hits.sort((a, b) => a.s - b.s || b.e - a.e);
  let at = 0;
  const keep: typeof hits = [];
  for (const h of hits) if (h.s >= at) { keep.push(h); at = h.e; }
  at = 0;
  const out: ReactNode[] = [];
  keep.forEach((h, i) => {
    if (h.s > at) out.push(text.slice(at, h.s));
    out.push(<button key={i} type="button" onClick={() => onTerm(h.g)} className="underline decoration-dotted decoration-primary/70 underline-offset-[6px]">{text.slice(h.s, h.e)}</button>);
    at = h.e;
  });
  if (at < text.length) out.push(text.slice(at));
  return <>{out}</>;
}

/** One original unit, text unaltered, with Jild/Hissa/page and its takhreej footnotes. */
export function UnitCard({ u, footnotes, bookmarked, onBookmark, fullView = false, read = false, onRead }: { u: BaharUnit; footnotes: Record<string, string>; bookmarked: boolean; onBookmark: () => void; fullView?: boolean; read?: boolean; onRead?: () => void }) {
  const { lang } = useStore();
  const ur = lang === "ur";
  const [src, setSrc] = useState(false);
  const [open, setOpen] = usePassageOpen(`bahar:${u.id}`);
  const [term, setTerm] = useState<GlossEntry | null>(null);
  const x = useMemo(() => extractUnit(u.kind, u.text), [u]);
  const terms = useMemo(() => termsIn(u.text), [u]);
  // Rulings must retain their exceptions and qualifications, not isolated if/then snippets.
  const glance = u.kind === "hadith" && x.short && !fullView && !open;
  const notes = footnoteKeys(u).filter((k) => footnotes[k]);
  const k = KIND[u.kind] ?? { en: u.kind, ur: u.kind };
  const R = (t: string) => <Rich text={t} terms={terms} onTerm={setTerm} />;
  if (!bookItemSafe("bahar", u.id)) return null;
  return (
    <ReadingItem id={`bahar:${u.id}`} text={u.text} onResume={() => setOpen(true)}><article className={`rounded-2xl border bg-card p-4 ${read ? "border-primary/30 opacity-90" : "border-border"}`}>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] font-bold text-muted-foreground">
        <span className="rounded-full bg-primary/15 px-2 py-0.5 text-primary">{ur ? k.ur : k.en}{u.num != null ? ` ${u.num}` : ""}</span>
        {/* A word found anywhere is not a verdict on the reader's situation. Keep it in context. */}
        {x.books.length ? <span className="rounded-full bg-accent/20 px-2 py-0.5 text-accent-foreground">{x.books.slice(0, 2).join(" · ")}</span> : null}
        {x.shape === "qa" ? <span className="rounded-full bg-secondary px-2 py-0.5 text-foreground">{ur ? "Sawal-Jawab" : "Q & A"}</span> : null}
        <span>{ur ? "Jild" : "Vol"} {u.jild}{u.hissa ? ` · ${ur ? "Hissa" : "Part"} ${u.hissa}` : ""} · {ur ? "Safha" : "p."} {u.p0}{u.p1 !== u.p0 ? `–${u.p1}` : ""}</span>
        <span className="ml-auto flex items-center">
          {onRead ? <button type="button" onClick={onRead} aria-label={read ? "Mark unread" : "Mark read"} className="p-1 text-primary">{read ? <CheckCircle2 className="size-4" /> : <Circle className="size-4" />}</button> : null}
          <button type="button" onClick={onBookmark} aria-label={bookmarked ? "Remove bookmark" : "Bookmark"} className="p-1 text-primary">
            {bookmarked ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
          </button>
        </span>
      </div>
      {glance ? <Glance u={u} x={x} R={R} ur={ur} /> : <p data-reading-text lang="ur" dir="rtl" className="whitespace-pre-line text-right text-[1.06em] leading-[2.1] text-foreground">{R(u.text)}</p>}
      {term ? (
        <div className="mt-2 flex items-start gap-2 rounded-xl bg-primary/10 p-2 text-xs text-foreground">
          <span lang="ur" className="font-bold">{term.w}</span><span className="flex-1">— {ur ? term.ru : term.en} <span className="text-muted-foreground">({ur ? "app note" : "app note"})</span></span>
          <button type="button" onClick={() => setTerm(null)} className="font-bold text-muted-foreground" aria-label="Close">×</button>
        </div>
      ) : null}
      {u.kind === "hadith" && x.short && !fullView ? (
        <button type="button" onClick={() => setOpen(!open)} className="mt-2 rounded-full border border-border px-3 py-1.5 text-xs font-bold text-primary">
          {open ? (ur ? "Mukhtasar dekhein" : "Short view") : (ur ? "Poora asal matn" : "Full original text")}
        </button>
      ) : null}
      {terms.length ? (
        <details className="mt-3 rounded-xl bg-secondary/40 p-2 text-xs">
          <summary className="cursor-pointer font-bold text-muted-foreground">{ur ? `Mushkil alfaaz (${terms.length}) — app note` : `Hard words (${terms.length}) — app note`}</summary>
          <ul className="mt-2 space-y-1">{terms.map((g) => <li key={g.w}><span lang="ur" className="font-bold text-foreground">{g.w}</span> — {ur ? g.ru : g.en}</li>)}</ul>
        </details>
      ) : null}
      {notes.length ? (
        <div className="mt-3">
          <button type="button" onClick={() => setSrc((v) => !v)} className="flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 text-xs font-bold text-foreground">
            <ScrollText className="size-3.5" />{src ? (ur ? "Hawala band karein" : "Hide sources") : (ur ? "حوالہ جات / Takhreej" : "Sources / takhreej")}
          </button>
          {src ? notes.map((n) => (
            <div key={n} className="mt-2 rounded-xl bg-secondary/50 p-3">
              <p className="mb-1 text-[10px] font-bold text-muted-foreground">{n.replace("j", ur ? "Jild " : "Vol ").replace("-p", ur ? " · Safha " : " · p.")}</p>
              <p lang="ur" dir="rtl" className="whitespace-pre-line text-right text-sm leading-loose text-muted-foreground">{footnotes[n]}</p>
            </div>
          )) : null}
        </div>
      ) : null}
    </article></ReadingItem>
  );
}

/** Glance layer: exact slices of the original only — never reworded. */
function Glance({ u, x, R, ur }: { u: BaharUnit; x: Extract; R: (t: string) => ReactNode; ur: boolean }) {
  const t = (s: { s: number; e: number }) => u.text.slice(s.s, s.e).trim();
  if (u.kind === "hadith") {
    const lead = x.segs.find((s) => s.role === "lead");
    const body = x.segs.filter((s) => (s.role === "words" || s.role === "ask") && t(s));
    return (
      <div lang="ur" dir="rtl" className="text-right">
        {lead ? <details className="mb-2"><summary className="cursor-pointer text-[0.8em] leading-loose text-muted-foreground">{t(lead).slice(0, 70)}{t(lead).length > 70 ? "…" : ""}</summary><p className="text-[0.8em] leading-loose text-muted-foreground">{t(lead)}</p></details> : null}
        <div className="space-y-2">{body.map((w) => w.role === "ask" ? (
          <div key={w.s} className="rounded-xl border-r-4 border-accent bg-accent/15 px-3 py-2">
            <p className="text-[10px] font-bold text-muted-foreground" dir="ltr">{ur ? "Sawal" : "Question"}</p>
            <p className="text-[1.05em] leading-[2] text-foreground">{R(t(w))}</p>
          </div>
        ) : (
          <blockquote key={w.s} className="rounded-xl border-r-4 border-primary bg-primary/10 px-3 py-2 text-[1.15em] font-semibold leading-[2.1] text-foreground">{R(t(w))}</blockquote>
        ))}</div>
      </div>
    );
  }
  const lead = x.segs.find((s) => s.role === "lead");
  const iff = x.segs.find((s) => s.role === "if");
  const then = x.segs.find((s) => s.role === "then");
  const points = x.segs.filter((s) => s.role === "point" && t(s));
  return (
    <div lang="ur" dir="rtl" className="text-right">
      {lead ? <p className="text-[1.1em] font-semibold leading-[2.1] text-foreground">{R(t(lead))}</p> : null}
      {iff && then ? (
        <div className="mt-1 space-y-1.5">
          <div className="rounded-xl bg-secondary/60 px-3 py-2"><span className="ml-2 text-[10px] font-bold text-muted-foreground">{ur ? "Agar" : "If"}</span><span className="text-[1.02em] leading-[2]">{R(t(iff))}</span></div>
          <div className="rounded-xl border-r-4 border-primary bg-primary/10 px-3 py-2"><span className="ml-2 text-[10px] font-bold text-muted-foreground">{ur ? "To" : "Then"}</span><span className="text-[1.05em] font-semibold leading-[2]">{R(t(then))}</span></div>
        </div>
      ) : null}
      <ul className="mt-2 space-y-2">{points.map((p) => (
        <li key={p.s} className="flex gap-2 text-[1em] leading-[2] text-foreground/90"><span className="mt-3 size-1.5 shrink-0 rounded-full bg-primary" /><span>{R(t(p))}</span></li>
      ))}</ul>
    </div>
  );
}

export function SourceNote() {
  const { lang } = useStore();
  return (
    <p className="rounded-xl bg-secondary/40 p-3 text-[11px] text-muted-foreground">
      {lang === "ur"
        ? "Matn: Bahar-e-Shariat (Sadr-ush-Shariah Mufti Amjad Ali Azmi), Maktaba-tul-Madina takhreej-shuda nuskha — bila tabdeeli. Jo masla yahan na mile, kisi mustanad Mufti (Dar-ul-Ifta Ahl-e-Sunnat) se poochein."
        : "Text: Bahar-e-Shariat by Sadr-ush-Shariah Mufti Amjad Ali Azmi, Maktaba-tul-Madina takhreej edition — shown unaltered. If your question isn't covered, ask a qualified Mufti (Dar-ul-Ifta Ahl-e-Sunnat)."}
    </p>
  );
}

/** Renders units in pages so very long chapters stay smooth. */
export function UnitList({ units, footnotes, groups }: { units: BaharUnit[]; footnotes: Record<string, string>; groups?: { id: string; label: string; units: BaharUnit[] }[] | undefined }) {
  const { bookmarks, toggleBm, fullView, setFullView, read, toggleRead, scale, setScale } = useBaharPrefs();
  const { lang } = useStore();
  const ur = lang === "ur";
  const [n, setN] = useState(25);
  const section = useReadingScope();
  const { state: history } = useReadingHistory();
  const resumeItem = history.anchors[history.threads[section] || section]?.item;
  useEffect(() => { const index = units.findIndex(u => `bahar:${u.id}` === resumeItem); setN(Math.max(25, index + 1)); }, [units, resumeItem]);
  const readSet = useMemo(() => new Set(read), [read]);
  const done = units.filter((u) => readSet.has(u.id)).length;
  const card = (u: BaharUnit) => <UnitCard key={u.id} u={u} footnotes={footnotes} fullView={fullView} bookmarked={bookmarks.includes(u.id)} onBookmark={() => toggleBm(u.id)} read={readSet.has(u.id)} onRead={() => toggleRead(u.id)} />;
  return (
    <div className="space-y-3" style={{ fontSize: `${16 * scale}px` }}>
      <div className="flex items-center gap-2 text-xs font-bold" style={{ fontSize: 12 }}>
        <div className="flex flex-1 rounded-full bg-secondary p-1">
          {[false, true].map((v) => (
            <button key={String(v)} type="button" onClick={() => setFullView(v)} className={`flex-1 rounded-full py-1.5 ${fullView === v ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`}>
              {v ? (ur ? "Sirf asal matn" : "Original only") : (ur ? "Aasan view" : "Easy view")}
            </button>
          ))}
        </div>
        <div className="flex rounded-full bg-secondary p-1" aria-label="Text size">
          {[0.9, 1, 1.15, 1.3].map((v, i) => (
            <button key={v} type="button" onClick={() => setScale(v)} className={`rounded-full px-2 py-1.5 ${scale === v ? "bg-primary text-primary-foreground" : "text-muted-foreground"}`} style={{ fontSize: 10 + i * 2 }}>A</button>
          ))}
        </div>
      </div>
      <div style={{ fontSize: 11 }} className="text-muted-foreground">
        <div className="h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full bg-primary" style={{ width: `${units.length ? (done / units.length) * 100 : 0}%` }} /></div>
        <p className="mt-1">{ur ? `${done}/${units.length} parh liye` : `${done} of ${units.length} read`}</p>
      </div>
      {groups ? groups.map((g, gi) => {
        const gd = g.units.filter((u) => readSet.has(u.id)).length;
        return (
          <ReadingGroup id={g.id} key={g.id} className="rounded-2xl border border-border bg-secondary/30 p-2" open={gi === 0}>
            <summary className="flex cursor-pointer items-center gap-2 p-1 font-bold text-foreground" style={{ fontSize: 14 }}>
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] text-primary-foreground">{gi + 1}</span>
              <span className="flex-1">{g.label}</span>
              <span className="text-[11px] text-muted-foreground">{gd}/{g.units.length}</span>
            </summary>
            <div className="mt-2 space-y-3">{g.units.map(card)}</div>
          </ReadingGroup>
        );
      }) : (
        <>
          {units.slice(0, n).map(card)}
          {units.length > n ? (
            <button type="button" onClick={() => setN((x) => x + 25)} className="w-full rounded-xl border border-border py-3 text-sm font-bold text-primary">
              {ur ? `Mazeed dekhein (${units.length - n} baqi)` : `Show more (${units.length - n} left)`}
            </button>
          ) : null}
        </>
      )}
    </div>
  );
}
