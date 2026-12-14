import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/naik-amaal/AppShell";
import { DayView } from "@/components/naik-amaal/DayView";

const title = "Day Record — Naik Amaal";
const description =
  "Review and edit any past day: prayers with Jama'at quality, Sunnah practices, sins admitted and Qaza fulfilled.";

export const Route = createFileRoute("/day/$date")({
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
  component: DayPage,
});

function DayPage() {
  const { date } = Route.useParams();
  return (
    <AppShell title="Day record" subtitle="Review and edit this day">
      <DayView date={date} />
    </AppShell>
  );
}
