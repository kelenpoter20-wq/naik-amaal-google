import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, ChevronRight, LifeBuoy, Search } from "lucide-react";
import { AppShell, Card } from "@/components/naik-amaal/AppShell";
import { AddonsPanel } from "@/components/naik-amaal/AddonsPanel";
import { SourceNote, useBaharIndex, useBaharPrefs } from "@/components/naik-amaal/BaharUi";
import { useStore } from "@/lib/naik-amaal/store";
import { SECTION_UR, topicVisible } from "@/lib/naik-amaal/bahar";

const title = "Nafil Amaal & Masail — Naik Amaal";
const description = "Turn on extra ibadat like Tahajjud or Nafil roza, and read every Bahar-e-Shariat ruling filtered for your age.";

export const Route = createFileRoute("/extra")({
  head: () => ({
    meta: [
      { title }, { name: "description", content: description },
      { property: "og:title", content: title }, { property: "og:description", content: description },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ExtraPage,
});

function ExtraPage() {
  const { data, lang } = useStore();
  const ur = lang === "ur";
  const { idx, err } = useBaharIndex();
  const { otherGender, setOtherGender, bookmarks } = useBaharPrefs();
  const [last, setLast] = useState<string | null>(null);
  useEffect(() => { try { setLast(localStorage.getItem("naik-amaal:bahar-last")); } catch { setLast(null); } }, []);
  const lastTopic = last ? idx?.topics.find((t) => t.id === last) : undefined;
  const vis = (id: string) => { const t = idx?.topics.find((x) => x.id === id); return t ? topicVisible(t, data.preset, otherGender) : false; };

  return (
    <AppShell title={ur ? "Nafil Amaal aur Masail" : "Extra Ibadat & Masail"} subtitle={ur ? "Jo ibadat aap karte hain woh on karein — Today par sirf wohi dikhegi." : "Switch on what you practise — only those appear on Today."}>
      <AddonsPanel />

      <Card title={ur ? "Bahar-e-Shariat — masail" : "Bahar-e-Shariat — rulings"}>
        <Link to="/bahar/search" className="mb-3 flex items-center gap-2 rounded-xl border border-border bg-secondary/40 px-3 py-2.5 text-sm text-muted-foreground">
          <Search className="size-4" />{ur ? "Masla talash karein…" : "Search a ruling…"}
          {bookmarks.length ? <span className="ml-auto text-xs font-bold text-primary">{bookmarks.length} {ur ? "mehfooz" : "saved"}</span> : null}
        </Link>
        <Link to="/roohani" className="mb-3 block rounded-xl bg-secondary px-3 py-2 text-sm font-bold text-foreground">{ur ? "Roohani Ilaj aur Namaz ke alfaaz (Dawat-e-Islami) →" : "Roohani Ilaj & Namaz recitations (Dawat-e-Islami) →"}</Link>
        <Link to="/fatawa" className="mb-3 block rounded-xl bg-secondary px-3 py-2 text-sm font-bold text-foreground">{ur ? "Fatawa-e-Razaviyyah — har bab mein Fatawa aur Rasail tab →" : "Fatawa-e-Razaviyyah — Fatawa & Rasail tabs in every chapter →"}</Link>
        {err ? <p className="text-sm text-destructive">{ur ? "Kitab load nahin hui." : "Couldn't load the book."}</p> : !idx ? <p className="text-sm text-muted-foreground">{ur ? "Load ho raha hai…" : "Loading…"}</p> : (
          <>
            {lastTopic && vis(lastTopic.id) ? (
              <Link to="/bahar/topic/$id" params={{ id: lastTopic.id }} className="mb-3 flex items-center gap-2 rounded-xl bg-primary/10 px-3 py-2.5 text-sm font-bold text-primary">
                <BookOpen className="size-4" /><span className="flex-1">{ur ? "Wahin se parhein" : "Continue reading"}: {lastTopic.title_en}</span><ChevronRight className="size-4" />
              </Link>
            ) : null}
            <p className="mb-2 flex items-center gap-1.5 text-xs font-bold text-foreground"><LifeBuoy className="size-4 text-primary" />{ur ? "Foran madad" : "Quick help"}</p>
            <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
              {idx.situations.filter((s) => s.scope_topics.some(vis)).map((s) => (
                <Link key={s.id} to="/bahar/situation/$id" params={{ id: s.id }} className="w-40 shrink-0 rounded-xl border border-border bg-card p-3 text-xs font-bold text-foreground hover:bg-secondary">
                  {s.title_en}
                </Link>
              ))}
            </div>
            <div className="space-y-2">
              {idx.sections.map((s) => {
                const n = s.topic_ids.filter(vis).length;
                if (!n) return null;
                return (
                  <Link key={s.id} to="/bahar/section/$id" params={{ id: s.id }} className="flex items-center gap-3 rounded-xl border border-border p-3 hover:bg-secondary">
                    <BookOpen className="size-5 shrink-0 text-primary" />
                    <span className="flex-1"><span className="block text-sm font-bold text-foreground">{ur ? SECTION_UR[s.id] ?? s.title_en : s.title_en}</span>
                      <span className="block text-[11px] text-muted-foreground">{n} {ur ? "abwab" : "topics"}</span></span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </Link>
                );
              })}
            </div>
            {data.preset === "men" || data.preset === "women" ? (
              <label className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <input type="checkbox" checked={otherGender} onChange={(e) => setOtherGender(e.target.checked)} />
                {data.preset === "men" ? (ur ? "Khawateen ke masail bhi dikhayein (ghar walon ki rehnumai ke liye)" : "Also show women's rulings (to guide family)") : (ur ? "Mardon ke masail bhi dikhayein" : "Also show men's rulings")}
              </label>
            ) : null}
          </>
        )}
      </Card>
      <SourceNote />
      <Link to="/badges" className="block text-center text-xs font-bold text-primary">{ur ? "Progress aur badges dekhein" : "View progress & badges"}</Link>
    </AppShell>
  );
}
