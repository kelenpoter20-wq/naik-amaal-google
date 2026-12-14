import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { useBaharIndex, useBaharPrefs } from "@/components/naik-amaal/BaharUi";
import { useStore } from "@/lib/naik-amaal/store";
import { useReadingHistory } from "@/components/naik-amaal/ReadingProgress";
import { Check } from "lucide-react";
import { loadSearch, topicVisible } from "@/lib/naik-amaal/bahar";
import { cleanEasy, easyVisible, loadEasySearch } from "@/lib/naik-amaal/easyNamaz";
import { loadFatawaSearch, matchScore, normUr, type FatawaSearchRow } from "@/lib/naik-amaal/fatawa";

export const Route = createFileRoute("/bahar/search")({
  head: () => ({
    meta: [
      { title: "Search Bahar-e-Shariat & Fatawa — Naik Amaal" }, { name: "description", content: "Search Bahar-e-Shariat and Fatawa-e-Razaviyyah offline, tolerant of spelling differences." },
      { property: "og:title", content: "Search Bahar-e-Shariat & Fatawa — Naik Amaal" }, { property: "og:description", content: "Offline search across every mas'ala and fatwa." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SearchPage,
});

type Src = "all" | "bahar" | "fatawa";
type Hit = { id: string; topic: string; text: string; src: "bahar" | "fatawa" | "easy"; risala?: string | undefined; score: number };

function SearchPage() {
  const { data, lang } = useStore();
  const { state: history } = useReadingHistory();
  const ur = lang === "ur";
  const { idx } = useBaharIndex();
  const { bookmarks, otherGender } = useBaharPrefs();
  const [rows, setRows] = useState<[string, string, string][]>([]);
  const [frows, setFrows] = useState<FatawaSearchRow[]>([]);
  const [erows, setErows] = useState<[string, string, string, string][]>([]);
  const [q, setQ] = useState("");
  const [src, setSrc] = useState<Src>("all");
  useEffect(() => { loadSearch().then(setRows); loadFatawaSearch().then(setFrows).catch(() => setFrows([])); loadEasySearch().then(setErows).catch(() => {}); }, []);
  const visibleTopics = useMemo(() => new Set((idx?.topics ?? []).filter((t) => topicVisible(t, data.preset, otherGender)).map((t) => t.id)), [idx, data.preset, otherGender]);
  const name = (t: string) => idx?.topics.find((x) => x.id === t)?.title_en ?? t;
  const term = q.trim().toLowerCase();
  const nq = normUr(q);
  const topicHits = term ? (idx?.topics ?? []).filter((t) => visibleTopics.has(t.id) && (t.title_en.toLowerCase().includes(term) || normUr(t.title_ur).includes(nq))).slice(0, 10) : [];
  const hits = useMemo(() => {
    if (nq.length < 2) return [] as Hit[];
    const out: Hit[] = [];
    if (src !== "fatawa") for (const r of rows) { if (!visibleTopics.has(r[1])) continue; const s = matchScore(q, r[2]); if (s) out.push({ id: r[0], topic: r[1], text: r[2], src: "bahar", score: s + 0.5 }); }
    if (src !== "bahar") for (const r of frows) { if (!visibleTopics.has(r[1])) continue; const s = matchScore(q, r[2], r[3]); if (s) out.push({ id: r[0], topic: r[1], text: r[2], src: "fatawa", risala: r[4], score: s }); }
    if (src !== "fatawa") for (const r of erows) { if (!visibleTopics.has(r[1]) || !easyVisible({ g: (r[3] || undefined) as "f" | "h" | undefined }, data.preset, otherGender)) continue; const s = matchScore(q, r[2]); if (s) out.push({ id: r[0], topic: r[1], text: cleanEasy(r[2]), src: "easy", score: s + 0.4 }); }
    return out.sort((a, b) => b.score - a.score).slice(0, 80);
  }, [nq, q, src, rows, frows, erows, visibleTopics, data.preset, otherGender]);
  const saved = rows.filter((r) => bookmarks.includes(r[0]) && visibleTopics.has(r[1]));
  const Row = ({ h }: { h: Pick<Hit, "id" | "topic" | "text" | "src" | "risala"> }) => {
    const label = <>{history.read[`${h.src}:${h.id}`] ? <Check aria-label="Read" className="float-right size-3 text-muted-foreground" /> : null}<span className="block text-[11px] font-bold text-primary">{h.src === "fatawa" ? (h.risala ? "Risala · " : "Fatawa-e-Razaviyyah · ") : h.src === "easy" ? "Asaan (Namaz Ke Ahkam) · " : "Bahar · "}{name(h.topic)}</span><span lang="ur" dir="rtl" className="block text-right text-sm leading-loose text-foreground">{h.text}…</span></>;
    return h.risala
      ? <Link to="/fatawa/risala/$id" params={{ id: h.risala }} className="surface block rounded-xl border border-border p-3 hover:bg-secondary">{label}</Link>
      : <Link to="/bahar/topic/$id" params={{ id: h.topic }} className="surface block rounded-xl border border-border p-3 hover:bg-secondary">{label}</Link>;
  };
  return (
    <AppShell title={ur ? "Masla talash" : "Search rulings"} subtitle={ur ? "Urdu alfaz ya English bab ka naam likhein" : "Type Urdu words or an English topic name"}>
      <Link to="/extra" className="text-xs font-bold text-primary">← {ur ? "Wapas" : "Back"}</Link>
      <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="وضو، روزہ، fasting…" className="w-full rounded-xl border border-border bg-card px-3 py-3 text-base text-foreground" />
      <div className="flex gap-2 text-xs font-bold">
        {(["all", "bahar", "fatawa"] as Src[]).map((s) => (
          <button key={s} type="button" onClick={() => setSrc(s)} className={`rounded-full px-3 py-1.5 ${src === s ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>{s === "all" ? (ur ? "Sab" : "All") : s === "bahar" ? "Bahar" : "Fatawa"}</button>
        ))}
      </div>
      <p className="text-[10px] text-muted-foreground">{ur ? "Zer-zabar aur ی/ي، ہ/ه jaise farq nazar-andaz hote hain; har lafz ka milna zaroori hai." : "Diacritics and letter variants (ی/ي, ہ/ه) are ignored; every word you type must appear."}</p>
      {topicHits.map((t) => <Link key={t.id} to="/bahar/topic/$id" params={{ id: t.id }} className="block rounded-xl bg-secondary px-3 py-2 text-sm font-bold text-foreground">{t.title_en} · <span lang="ur">{t.title_ur}</span></Link>)}
      <div className="space-y-2">{hits.map((h) => <Row key={h.src + h.id} h={h} />)}</div>
      {nq.length >= 2 && !hits.length && !topicHits.length ? <p className="text-sm text-muted-foreground">{ur ? "Kuch nahin mila." : "Nothing found."}</p> : null}
      {!term && saved.length ? (<><p className="text-sm font-bold text-foreground">{ur ? "Mehfooz masail" : "Saved rulings"}</p><div className="space-y-2">{saved.map((r) => <Row key={r[0]} h={{ id: r[0], topic: r[1], text: r[2], src: "bahar" }} />)}</div></>) : null}
    </AppShell>
  );
}
