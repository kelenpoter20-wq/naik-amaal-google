import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { SourceNote, UnitList, useBaharIndex, useBaharPrefs } from "@/components/naik-amaal/BaharUi";
import { useStore } from "@/lib/naik-amaal/store";
import { loadTopic, topicVisible, type BaharUnit } from "@/lib/naik-amaal/bahar";

export const Route = createFileRoute("/bahar/situation/$id")({
  head: () => ({
    meta: [
      { title: "Quick help — Bahar-e-Shariat — Naik Amaal" }, { name: "description", content: "The exact Bahar-e-Shariat masail for an everyday situation." },
      { property: "og:title", content: "Quick help — Bahar-e-Shariat" }, { property: "og:description", content: "Exact masail for an everyday situation." },
      { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SituationPage,
});

function SituationPage() {
  const { id } = Route.useParams();
  const { data, lang } = useStore();
  const ur = lang === "ur";
  const { idx } = useBaharIndex();
  const { otherGender } = useBaharPrefs();
  const sit = idx?.situations.find((s) => s.id === id);
  const [res, setRes] = useState<{ units: BaharUnit[]; footnotes: Record<string, string> } | null>(null);
  useEffect(() => {
    if (!sit || !idx) return;
    const topics = sit.scope_topics.filter((t) => { const x = idx.topics.find((y) => y.id === t); return x && topicVisible(x, data.preset, otherGender); });
    Promise.all(topics.map(loadTopic)).then((all) => {
      const want = new Set(sit.unit_ids);
      const units = all.flatMap((d) => d.units).filter((u) => want.has(u.id));
      units.sort((a, b) => sit.unit_ids.indexOf(a.id) - sit.unit_ids.indexOf(b.id));
      setRes({ units, footnotes: Object.assign({}, ...all.map((d) => d.footnotes)) });
    });
  }, [sit, idx, data.preset, otherGender]);
  return (
    <AppShell title={sit?.title_en ?? "…"} subtitle={ur ? "Bahar-e-Shariat ke asal alfaz" : "Exact words of Bahar-e-Shariat"}>
      <Link to="/extra" className="text-xs font-bold text-primary">← {ur ? "Wapas" : "Back"}</Link>
      {sit ? (
        <div className="flex flex-wrap gap-2">
          {sit.scope_topics.map((t) => { const x = idx!.topics.find((y) => y.id === t); return x && topicVisible(x, data.preset, otherGender) ? <Link key={t} to="/bahar/topic/$id" params={{ id: t }} className="rounded-full bg-secondary px-3 py-1 text-[11px] font-bold text-foreground">{x.title_en}</Link> : null; })}
        </div>
      ) : null}
      {!res ? <p className="text-sm text-muted-foreground">{ur ? "Load ho raha hai…" : "Loading…"}</p> : res.units.length ? <UnitList units={res.units} footnotes={res.footnotes} /> : <p className="text-sm text-muted-foreground">{ur ? "Is profile ke liye yahan masail nahin." : "No rulings here for this profile."}</p>}
      <SourceNote />
    </AppShell>
  );
}
