import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { FatwaCard } from "@/components/naik-amaal/FatawaUi";
import { useStore } from "@/lib/naik-amaal/store";
import { loadFatawaIndex, loadFront, type FatawaIndex, type Fatwa } from "@/lib/naik-amaal/fatawa";

export const Route = createFileRoute("/fatawa/")({
  head: () => ({
    meta: [
      { title: "Fatawa-e-Razaviyyah shelf — Naik Amaal" }, { name: "description", content: "Browse Fatawa-e-Razaviyyah by jild, with its prefaces, offline." },
      { property: "og:title", content: "Fatawa-e-Razaviyyah shelf" }, { property: "og:description", content: "All jilds of Fatawa-e-Razaviyyah, sorted into Bahar-e-Shariat chapters." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FatawaShelf,
});

function FatawaShelf() {
  const { lang } = useStore();
  const ur = lang === "ur";
  const [idx, setIdx] = useState<FatawaIndex | null>(null);
  const [jild, setJild] = useState<string | null>(null);
  const [front, setFront] = useState<Fatwa[]>([]);
  useEffect(() => { loadFatawaIndex().then(setIdx); }, []);
  useEffect(() => { if (jild) loadFront(jild).then(setFront); }, [jild]);
  return (
    <AppShell title="Fatawa-e-Razaviyyah" subtitle={idx ? `${idx.total} ${ur ? "hisse, 30 jild" : "records, 30 jilds"}` : ""}>
      <Link to="/extra" className="text-xs font-bold text-primary">← {ur ? "Wapas" : "Back"}</Link>
      <p className="text-xs text-muted-foreground">{ur ? "Har fatwa Bahar-e-Shariat ke mutalliq bab ke 'Fatawa' ya 'Rasail' tab mein hai. Yahan har jild ka pesh-lafz aur muqaddama hai." : "Every fatwa sits in the matching Bahar-e-Shariat chapter under its Fatawa or Rasail tab. Here are each jild's prefaces."}</p>
      <Link to="/bahar/search" className="block rounded-xl bg-primary py-2 text-center text-sm font-bold text-primary-foreground">{ur ? "Fatawa aur Bahar mein talash" : "Search Fatawa & Bahar"}</Link>
      <div className="grid grid-cols-4 gap-2">
        {idx?.jilds.map((j) => (
          <button key={j.jild} type="button" onClick={() => setJild(j.jild)} className={`rounded-xl py-2 text-sm font-bold ${jild === j.jild ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground"}`}>J{j.jild}</button>
        ))}
      </div>
      {jild ? (front.length ? <div className="space-y-2">{front.map((f) => <FatwaCard key={f.id} f={f} />)}</div> : <p className="text-sm text-muted-foreground">{ur ? "Is jild ka muqaddama source mein nahin." : "This jild's front matter isn't in the source."}</p>) : null}
    </AppShell>
  );
}
