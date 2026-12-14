import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { useBaharIndex, useBaharPrefs } from "@/components/naik-amaal/BaharUi";
import { useStore } from "@/lib/naik-amaal/store";
import { SECTION_UR, topicVisible } from "@/lib/naik-amaal/bahar";

export const Route = createFileRoute("/bahar/section/$id")({
  head: () => ({
    meta: [
      { title: "Bahar-e-Shariat section — Naik Amaal" }, { name: "description", content: "Topics of this Bahar-e-Shariat section, filtered for your profile." },
      { property: "og:title", content: "Bahar-e-Shariat section — Naik Amaal" }, { property: "og:description", content: "Topics of this Bahar-e-Shariat section." },
      { property: "og:type", content: "article" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SectionPage,
});

function SectionPage() {
  const { id } = Route.useParams();
  const { data, lang } = useStore();
  const ur = lang === "ur";
  const { idx } = useBaharIndex();
  const { otherGender } = useBaharPrefs();
  const sec = idx?.sections.find((s) => s.id === id);
  const topics = sec ? sec.topic_ids.map((t) => idx!.topics.find((x) => x.id === t)!).filter((t) => t && topicVisible(t, data.preset, otherGender)) : [];
  return (
    <AppShell title={sec ? (ur ? SECTION_UR[sec.id] ?? sec.title_en : sec.title_en) : "…"} subtitle={sec?.description ?? ""}>
      <Link to="/extra" className="text-xs font-bold text-primary">← {ur ? "Wapas" : "Back"}</Link>
      <div className="space-y-2">
        {topics.map((t) => (
          <Link key={t.id} to="/bahar/topic/$id" params={{ id: t.id }} className="flex items-center gap-3 rounded-xl border border-border bg-card p-3 hover:bg-secondary">
            <span className="flex-1">
              <span lang="ur" dir="rtl" className="block text-right text-base font-bold leading-loose text-foreground">{t.title_ur}</span>
              <span className="block text-[11px] text-muted-foreground">{t.title_en} · {t.unit_count} {ur ? "masail/ahadith" : "units"}</span>
            </span>
            <ChevronRight className="size-4 text-muted-foreground" />
          </Link>
        ))}
        {sec && !topics.length ? <p className="text-sm text-muted-foreground">{ur ? "Is profile ke liye yahan koi bab nahin." : "No topics here for this profile."}</p> : null}
      </div>
    </AppShell>
  );
}
