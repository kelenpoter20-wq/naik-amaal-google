import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { useStore } from "@/lib/naik-amaal/store";
import { ReadingArea, ReadingItem } from "@/components/naik-amaal/ReadingProgress";
import { loadRisala, type Risala } from "@/lib/naik-amaal/fatawa";

export const Route = createFileRoute("/fatawa/risala/$id")({
  head: () => ({
    meta: [
      { title: "Risala — Fatawa-e-Razaviyyah — Naik Amaal" }, { name: "description", content: "Read one of A'la Hazrat's treatises from Fatawa-e-Razaviyyah in full, unaltered, with its contents." },
      { property: "og:title", content: "Risala — Fatawa-e-Razaviyyah" }, { property: "og:description", content: "A'la Hazrat's full treatise, unaltered." },
      { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: RisalaPage,
});

function RisalaPage() {
  const { id } = Route.useParams();
  const { lang } = useStore();
  const ur = lang === "ur";
  const [r, setR] = useState<Risala | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => { setR(null); loadRisala(id).then(setR).catch(() => setErr(true)); }, [id]);
  return (
    <AppShell title={ur ? "Risala" : "Treatise"} subtitle="Fatawa-e-Razaviyyah">
      <Link to={r ? "/bahar/topic/$id" : "/fatawa"} params={{ id: r?.topic ?? "" }} className="text-xs font-bold text-primary">← {ur ? "Wapas" : "Back"}</Link>
      {err ? <p className="text-sm text-muted-foreground">{ur ? "Risala nahin khul saka." : "Couldn't open this treatise."}</p> : !r ? <p className="text-sm text-muted-foreground">{ur ? "Load ho raha hai…" : "Loading…"}</p> : (
        <>
          <h2 lang="ur" dir="rtl" className="text-right text-xl font-bold leading-loose text-foreground">{r.title}</h2>
          {!r.parts.length ? <p className="text-sm text-muted-foreground">{ur ? "Is risale mein mashkook ya na-mukammal matn hai; poora risala tasdeeq tak rok diya gaya hai." : "This treatise contains suspect or incomplete text; it is withheld as a whole pending source verification."}</p> : null}
          <details className="surface rounded-2xl border border-border p-3">
            <summary className="cursor-pointer text-sm font-bold text-foreground">{ur ? "Fehrist" : "Contents"}</summary>
            <ol className="mt-2 space-y-1">
              {r.parts.flatMap((p, i) => (p.ix?.length ? p.ix : [`${ur ? "Hissa" : "Part"} ${i + 1}`]).map((t, k) => (
                <li key={`${p.id}-${k}`}><a href={`#${p.id}`} lang="ur" dir="rtl" className="block text-right text-sm leading-loose text-primary">{t} <span className="text-[10px] text-muted-foreground">p.{p.p0}</span></a></li>
              )))}
            </ol>
          </details>
          <ReadingArea key={id} section={`risala/${id}`}>
          {r.parts.map((p, i) => {
            const prev = r.parts[i - 1];
            const gap = prev && p.p0 > prev.p1 + 1;
            return (
              <ReadingItem key={p.id} id={`fatawa:${p.id}`} text={p.t}><section id={p.id} className="space-y-2">
                {gap ? <p className="rounded-xl bg-secondary p-2 text-center text-[11px] text-muted-foreground">{ur ? `Safha ${prev.p1 + 1}–${p.p0 - 1}: is safhe ka matn dastyab nahin` : `Pages ${prev.p1 + 1}–${p.p0 - 1}: text not available in the source`}</p> : null}
                <p className="text-[10px] font-bold text-muted-foreground">J{p.j} · p.{p.p0}–{p.p1}</p>
                <p data-reading-text lang="ur" dir="rtl" className="whitespace-pre-line text-right text-[1.05rem] leading-[2.1] text-foreground">{p.t}</p>
                {p.src?.length ? <details className="text-[11px]"><summary className="cursor-pointer font-bold text-primary">{ur ? "Hawalajaat" : "References"}</summary>{p.src.map((s, k) => <p key={k} lang="ur" dir="rtl" className="whitespace-pre-line text-right leading-loose text-muted-foreground">{s.text}</p>)}</details> : null}
              </section></ReadingItem>
            );
          })}
          </ReadingArea>
          <p className="text-[10px] text-muted-foreground">Fatawa-e-Razaviyyah, Jild {r.j} — {ur ? "bila tabdeeli" : "unaltered"}.</p>
        </>
      )}
    </AppShell>
  );
}
