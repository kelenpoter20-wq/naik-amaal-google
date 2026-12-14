import { createFileRoute } from "@tanstack/react-router";
import { useT } from "@/lib/naik-amaal/i18n";
import { useMemo } from "react";
import { AppShell, Card } from "@/components/naik-amaal/AppShell";
import { getSpiritualRank, getTodayStr } from "@/lib/naik-amaal/domain";
import {
  averageScore,
  cleanWeek,
  currentStreak,
  loggedDates,
  scoreForDate,
  totalQazaFulfilled,
} from "@/lib/naik-amaal/selectors";
import { useStore } from "@/lib/naik-amaal/store";

const title = "Progress & Badges — Naik Amaal";
const description =
  "Track your streak, average Amaal score and unlock spiritual achievements like Faraz Master and Shield of Taqwa.";

export const Route = createFileRoute("/badges")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: BadgesPage,
});

function BadgesPage() {
  const { t } = useT();
  const { data, ready } = useStore();
  const today = getTodayStr();

  const stats = useMemo(() => {
    const streak = currentStreak(data, today);
    const todayScore = scoreForDate(data, today).total;
    return {
      streak,
      average: averageScore(data),
      days: loggedDates(data).length,
      qaza: totalQazaFulfilled(data),
      clean: cleanWeek(data, today),
      rank: getSpiritualRank(todayScore, streak),
    };
  }, [data, today]);

  const badges = [
    {
      title: "Faraz Master",
      desc: "Completed all 5 prayers for 7 consecutive days",
      icon: "🕌",
      earned: stats.streak >= 7,
      progress: `${Math.min(stats.streak, 7)}/7 days`,
    },
    {
      title: "Shield of Taqwa",
      desc: "Avoided all listed sins for a full week",
      icon: "🛡️",
      earned: stats.clean,
      progress: stats.clean ? "Complete" : "In progress",
    },
    {
      title: "Qaza Conqueror",
      desc: "Fulfilled 10 or more missed prayers",
      icon: "⚡️",
      earned: stats.qaza >= 10,
      progress: `${Math.min(stats.qaza, 10)}/10 prayers`,
    },
  ];

  return (
    <AppShell title={t("badges_title")} subtitle={t("badges_sub")}>
      <Card>
        <div className="flex items-center gap-4">
          <span aria-hidden className="text-4xl">
            {stats.rank.badge}
          </span>
          <div>
            <p className="text-lg font-extrabold text-foreground">{stats.rank.title}</p>
            <p className="text-xs text-muted-foreground">Your current spiritual rank</p>
          </div>
        </div>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <Stat label="Streak" value={ready ? String(stats.streak) : "—"} />
          <Stat label="Avg score" value={ready ? String(stats.average) : "—"} />
          <Stat label="Days logged" value={ready ? String(stats.days) : "—"} />
        </div>
      </Card>

      <Card title="🏆 Spiritual Achievements">
        <ul className="divide-y divide-border">
          {badges.map((b) => (
            <li key={b.title} className="flex items-center gap-4 py-3.5">
              <span
                aria-hidden
                className={`text-3xl ${b.earned ? "" : "opacity-30 grayscale"}`}
              >
                {b.icon}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-foreground">{b.title}</p>
                <p className="text-xs text-muted-foreground">{b.desc}</p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                  b.earned ? "bg-primary/15 text-primary" : "bg-secondary text-muted-foreground"
                }`}
              >
                {b.earned ? "Earned" : b.progress}
              </span>
            </li>
          ))}
        </ul>
      </Card>
    </AppShell>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-secondary/60 px-2 py-3 text-center">
      <div className="text-lg font-extrabold text-foreground">{value}</div>
      <div className="text-[11px] text-muted-foreground">{label}</div>
    </div>
  );
}
