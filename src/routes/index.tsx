import { createFileRoute } from "@tanstack/react-router";
import { useT } from "@/lib/naik-amaal/i18n";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { DayView } from "@/components/naik-amaal/DayView";
import { getTodayStr } from "@/lib/naik-amaal/domain";
import { PrayerTimesCard } from "@/components/naik-amaal/PrayerTimesCard";
import { AddonToday } from "@/components/naik-amaal/AddonToday";

const title = "Naik Amaal — Daily Salah & Self-Rectification Tracker";
const description =
  "Track your five daily prayers, Sunnah practices, sins and Qaza recovery privately on your phone.";

export const Route = createFileRoute("/")({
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
  component: Today,
});

function Today() {
  const { t } = useT();
  return (
    <AppShell wide title={t("app_name")} subtitle={t("today_subtitle")}>
      <DayView
        compact
        date={getTodayStr()}
        context={
          <>
            <PrayerTimesCard />
            <AddonToday compact />
          </>
        }
      />
    </AppShell>
  );
}
